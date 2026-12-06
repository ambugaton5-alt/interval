# Open sources for the brain (brain plan, research along the way)

5 December 2026. What each is, its terms, and what Interval may do with it. "Measure" means statistics are taken
offline and only numbers reach the app (as with GuitarSet's strums, ADR-030).

| Source | What | Terms | Use |
|---|---|---|---|
| Weimar Jazz Database (WJD) | 456 transcribed jazz solos, mostly horns (alto, tenor, soprano, baritone sax; trumpet; trombone; clarinet): notes, beats, chords, phrases, mid-level units, per-note loudness and vibrato | ODbL (jazzomat.hfm-weimar.de, not reachable from the workspace) | **In use**: read from `klausfrieler/jazzodata` (MIT, by the database's authors; R data files, `rdata` reads them). `critic/wjd_solos.py.txt` |
| jazzodata's Omnibook set | Charlie Parker Omnibook transforms | Package MIT; the Omnibook transcriptions are a commercial publication | Measure at most; not yet used |
| GuitarSet | 180 guitar solo takes, 5 styles | CC BY 4.0 | **In use** (critic v0) |
| Groove MIDI Dataset | 13 h of real drummers | CC BY 4.0, as far as known | Next: drum feel |
| Filosax | 24 h of jazz tenor sax, annotated | Files restricted to non-commercial research by request | **Excluded** |
| DadaGP | 26,181 Guitar Pro songs, 739 genres (the only large metal source found) | Research access by request; the tabs are fan transcriptions of commercial songs | **Excluded** for shipping; measuring would need the request and a decision |
| FiloBass | 48 transcribed jazz bass lines | Not yet checked | Candidate: walking bass |
| ImprovNet (2025) | A model for cross-genre and within-genre improvisation, with control over how far the style moves | Not yet checked | The design to read for blending (step 5) |
| Anticipatory Music Transformer | Infilling accompaniment around fixed parts | Apache 2.0 | Offline drafting (step 6) |
| BebopNet, MINGUS | Jazz solo models (MINGUS trained on the WJD; weights on Hugging Face) | Not yet checked | Reference only; Interval's planner stays rule-based and measured |

Gaps: no free transcribed corpus of metal, blues or country solos was found. Next places to look: open-licensed
Guitar Pro or MusicXML collections, and transcriptions released by their players.
