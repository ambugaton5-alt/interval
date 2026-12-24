# Library and shell · audit evidence

16 December 2026 · Chrome 158.0.8127.109 · Disposable local Windows candidate VUy4YQ · Same build as the parent report

## Five comparisons worth trying

1. From Find, enter [routine](query-routine.jpg), then [practice](query-practice.jpg). The first opens [the ten-minute session](result-routine.jpg) and the second selects [Tools](result-practice.jpg). The score bonus in [02-context-audio.js](../../../../src/page/module/02-context-audio.js#L1085) still treats the old Tools route as the direct match. The directory gives the session the group Library. The result order omits that group after the top hit. Check [search.json](search.json) and [verify.json](verify.json).
2. Search [buzzing in Find](query-buzzing.jpg), then [in Library](library-buzz.jpg). One leads to [changing chords](result-buzzing.jpg), the other to [hand technique](article-buzz.jpg). The full first article contains no “buzz” match. The hardcoded [beginner shortcut](../../../../src/page/blocks/61-iv-search.js#L155) and [test](../../../../tests/search_flow.cjs) currently support the conflicting destinations. A future check should require advice on the requested problem.
3. On [B04](start.jpg), “Press Start” is beside charts. The article has no Start button. The [later Play along example](lesson-play.jpg) begins at y=1333 in the same scrolled view where the line is near y=380. Contents overlaps text near the bottom. The [high-G ukulele lesson](uke-play.jpg) puts Play beside its diagram and names the string that changes.
4. [High-G Practice](uke-improvise.jpg) requests MIDI 69 → 68 on the fourth string. Hear line requests 57 → 56 → 55, all below the open C4 (60). A4 → A♭4 → G4 is attainable on that instrument. The displayed pattern and the guitar-specific instruction warrant a comparison with an instrument in hand. See [score requests](ukulele.json) and [session source](../../../../src/library/practice-session.js#L11). These are playback requests. No rendered output or listener response is inferred.
5. Download a synthetic backup, verify it, choose an invalid one and confirm Restore is disabled. [Check the preview](verify.jpg), remove the test pin, restore the original and [see the pin return](restored.jpg). Keep these distinct states. The files themselves stayed in the disposable browser profile.

## Scope and reproduction

Run from a local copy with Playwright and Chrome. Give the scripts a throwaway copy of the built site including dev/tools/serve.mjs. Use a duplicate evidence folder if keeping these results. No source builds, personal profiles, microphone, external playback or remote content are needed.

```
node probe.cjs FROZEN_SITE
node probe.cjs FROZEN_SITE paths
node probe.cjs FROZEN_SITE verify
node probe.cjs FROZEN_SITE search
node probe.cjs FROZEN_SITE access
node probe.cjs FROZEN_SITE ukulele
```

[Scan](scan.json) covers cold entry and the main destinations. [Paths](paths.json) records the song comparison, offline prompt, navigation and controls. [Verify](verify.json) includes backup, guide controls and search variations. [Access](access.json) covers high G and large text. These scripts use fresh, muted touch contexts, normally at 412 × 749 CSS pixels. Visible text and controls are sampled with limits. Timing depends on machine activity. Service workers are blocked. The offline song check simulates network loss after page load. It does not establish a cold offline start.

Two early selectors in paths timed out, one for a hidden Contents button and one for a remembered shelf state. Verify repeated the tasks using a stable heading and explicit Reference route. Access used the portrait Settings selector after rotating the view and timed out. Ukulele then opened [the landscape Settings rail at Room size](room-settings.jpg). The initial traces stay available. No manual screen-reader, physical phone or speaker result is claimed.

From the same candidate root I ran the following browser checks. [31 passed](suites.log) including Home, song placement, Settings, search and session recovery. The two search destinations show why pass counts alone are insufficient.

```
node --test --test-concurrency=1 dev/tests/toolbox_home.cjs dev/tests/search_flow.cjs dev/tests/settings_flow.cjs dev/tests/reference_songs.cjs dev/tests/session_recovery.cjs
```

[Tool cards](cards.json) include dated references and access methods. The public web comparisons used text and navigation links. I followed ChordBank’s diagram help from F minor, selected the verse on Hooktheory and followed the interval and chord entries from musictheory.net. Its interactive pages required JavaScript. PulseNote’s linked player was inaccessible. I used the public lesson text and consulted forScore documentation without a paid app session. A [player discussion](https://community.justinguitar.com/t/exercises-to-speed-up-chord-changes-and-how-to-maintain-them-when-strumming/403457) informed the timed chord change task. It is anecdotal. No competitor timing, audio quality or user preference is inferred.
