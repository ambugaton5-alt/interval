# Stand cards: sources on file

Every dated or attributed claim in `facts.py.txt` has a source here (plan items CT9 and MU5, 14 Dec 2026). If you add or change a card that names a person, a date, a place or a count, add its source to this file in the same change. A claim with no source is cut.

**What changed because of this check** (content batch 6, [content6-stand-text.json](../../corpus/polish/patches/content6-stand-text.json)):
- **Ten details corrected:** circle-first, twelve-bar, frying-pan, broadcaster, fuzz-tone, lucille, rosetta, p-bass, tab-old and meshuggah-four, each as recommended below.
- **eno-ambient (disputed year):** now dates the sleeve notes (1978), not the release.
- **Five flat cards now carry a turn:** cents, mayfield, jaco, b-bender and iz. Their new details come from the sources below:
  - **b-bender:** the strap mechanism.
  - **iz:** the 3 a.m. one-take session.
  - **cents:** the tuner's ±50-cent meter, which is in `dev/src/tuner/sheet.js`.
- **jumping-flea's link label** (“Play Aloha ʻOe, by his sister”): Liliʻuokalani, who wrote Aloha ʻOe, was Kalākaua’s sister and successor (same sources as the card).

The check below was made against the cards as they stood before these edits.

---


Input: `stand-claims.tsv`, 85 cards. All web lookups were standard-mode searches, with pages read where needed. Wikipedia is listed as a pointer, and a stronger source sits next to it wherever one was found.

## Tally

| Verdict | Count |
| --- | --- |
| CONFIRMED | 49 |
| ADJUST | 10 |
| DISPUTED | 1 |
| UNSOURCED | 0 |
| No dated or attributed claim | 25 |

ADJUST: circle-first, twelve-bar, frying-pan, broadcaster, fuzz-tone, lucille, rosetta, p-bass, tab-old, meshuggah-four.
DISPUTED: eno-ambient.

---

## Cards needing a change

### circle-first — ADJUST
- Claims checked: first circle of fifths; printed; composition manual; Diletsky; about 1679.
- Problem: Diletsky’s *Grammatika* was a handwritten treatise. The 1679 Moscow version with the circle, *Idea grammatikii musikiyskoy*, is a manuscript in the Russian State Library (GBL 107, p. 134). Wikipedia dates the first surviving version to Smolensk, 1677. Heinichen’s *Neu erfundene und gründliche Anweisung* (Hamburg, 1711) is the usual candidate for the first *printed* circle. Diletsky is the earliest known circle, not the first printed one.
- Corrected detail: “The earliest known circle of fifths is drawn in a handwritten composition treatise by Nikolay Diletsky, around 1679.”
- Sources: https://en.wikipedia.org/wiki/Circle_of_fifths (Circle of fifths); https://en.wikipedia.org/wiki/Mykola_Pavlovych_Dyletsky (Mykola Dyletsky); https://yahootuninggroupsultimatebackup.github.io/tuning/topicId_105509.html (tuning-list post citing the 1679 manuscript, GBL 107); C. Jensen, “A Theoretical Work of Late Seventeenth-Century Muscovy: Nikolai Diletskii’s Grammatika and the Earliest Circle of Fifths,” JAMS 45/2 (1992) 305–331; https://en.wikipedia.org/wiki/Johann_David_Heinichen (Heinichen, 1711).

### twelve-bar — ADJUST
- Claims checked: first in sheet music in the early 1910s; Handy’s “Memphis Blues” among the earliest; passed around by ear before that.
- Problem: Anthony Maggio’s “I Got the Blues” (1908) and the first verse of “Oh, You Beautiful Doll” (1911) were twelve-bar pieces published earlier. Hart Wand’s “Dallas Blues” (March 1912) is usually called the first true published blues. Handy’s “Memphis Blues” (September 1912) has a twelve-bar strain inside a multi-strain piece. Handy is a fair example, but “early 1910s” is too late a start.
- Corrected detail: “The twelve-bar blues reached sheet music between 1908 and 1912; Hart Wand’s ‘Dallas Blues’ and W. C. Handy’s ‘Memphis Blues’, both 1912, are among the earliest.”
- Sources: https://en.wikipedia.org/wiki/Dallas_Blues (Dallas Blues); https://en.wikipedia.org/wiki/The_Memphis_Blues (The Memphis Blues); https://pages.stolaf.edu/americanmusic/2015/03/02/the-memphis-blues-a-controversy-of-publications/ (St Olaf American Music: the Memphis Blues, a controversy of publications).

### frying-pan — ADJUST
- Claims checked: first commercially made electric guitar; lap steel; designed by George Beauchamp; built from 1932.
- Problem: the 1932 date, the lap-steel description and Beauchamp’s role are correct. But Beauchamp designed it with Paul Barth, who co-developed the horseshoe pickup. “First commercially made” is also contested: Stromberg-Voisinet announced a commercial “Electro” guitar in October 1928. That model was barely sold, used a different pickup principle, and may never have got past the prototype. Most sources say “first commercially successful”.
- Corrected detail: “The first commercially successful electric guitar was a lap steel: the Rickenbacker ‘Frying Pan’, designed by George Beauchamp with Paul Barth and built from 1932.”
- Sources: https://en.wikipedia.org/wiki/Frying_Pan_(guitar) (Frying Pan (guitar)); https://www.metmuseum.org/art/collection/search/729575 (The Met, “Frying Pan” Electro Hawaiian Guitar); https://www.premierguitar.com/gear/the-pickup-story-part-i-the-1920s (Premier Guitar, The Pickup Story Part I); https://vintageguitar.com/3657/stromberg-electro (Vintage Guitar, Stromberg Electro).

### broadcaster — ADJUST (minor)
- Claims checked: arrived in 1950 as the Broadcaster; Gretsch Broadkaster drums; renamed Telecaster; the interim guitars carry no model name.
- Problem: the single-pickup Esquire came first. It was made from March 1950 and appeared in the spring 1950 catalogue, but only in small numbers. The two-pickup guitar, with a truss rod added, was called the Broadcaster by October 1950. The rest checks out. Gretsch telegrammed on 20 February 1951; “Nocasters” carry only the Fender logo; “Telecaster” was on headstocks by about April or May 1951.
- Corrected detail: “Fender’s solid-body arrived in 1950 as the Esquire and, with two pickups, the Broadcaster.” Alternatively keep the wording and accept the simplification, which Guitar World also makes.
- Sources: https://www.guitarworld.com/gear/electric-guitars/how-fender-telecaster-got-its-name (Guitar World, How the Fender Telecaster got its name); https://en.wikipedia.org/wiki/Fender_Esquire (Fender Esquire).

### fuzz-tone — ADJUST (minor)
- Claims checked: faulty channel in a Nashville desk; fuzzy bass solo; Marty Robbins’s “Don’t Worry”; 1961; engineers built a box; first fuzz pedal sold.
- Problem: the session was recorded in 1960 at Bradley Studios (Quonset Hut). The single came out in February 1961. The Maestro FZ-1 (Gibson, 1962) by Glenn Snoddy and Revis Hobbs is usually called the first *widely marketed* fuzz. Wikipedia says “one of the first guitar pedals”, and other homemade or earlier fuzz units are argued over. The instrument was Grady Martin’s six-string Danelectro bass, so calling it a bass is fair.
- Corrected detail: “…put a fuzzy bass solo on Marty Robbins’s 1961 hit ‘Don’t Worry’… that box became the first fuzz pedal sold widely.”
- Sources: https://en.wikipedia.org/wiki/Don%27t_Worry_(Marty_Robbins_song) (Don’t Worry); https://www.npr.org/2018/06/10/618284484/remembering-the-engineer-who-created-rocks-unmistakable-fuzz (NPR, Remembering the engineer who created rock’s unmistakable fuzz); https://www.guitarworld.com/features/history-of-the-maestro-fz1 (Guitar World, history of the Maestro FZ-1).

### lucille — ADJUST (attribution)
- Claims checked: King ran back into a burning dance hall for his guitar; the fire started when two men fought over a woman named Lucille; he named his guitars after her.
- Problem: this is B. B. King’s own account, retold by him for decades and repeated by NPR, Rolling Stone and others. Independent details vary. It is usually placed in Twist, Arkansas, in winter 1949, though some say the mid-1950s. The heater is described as a kerosene barrel or a kerosene stove. The card states the story as fact.
- Corrected detail: add attribution, e.g. “By his own account, B. B. King named his guitars Lucille after…”
- Sources: https://www.npr.org/2015/05/15/407071609/b-b-kings-guitar-name-lucille-came-from-a-near-death-experi (NPR, B.B. King’s guitar name Lucille came from a near-death experience); https://rollingstone.com/feature/the-legacy-of-lucille-the-surprising-story-behind-b-b-kings-guitar-63896 (Rolling Stone, The Legacy of Lucille); https://encyclopediaofarkansas.net/entries/BB-King-19679 (Encyclopedia of Arkansas, B. B. King); https://en.wikipedia.org/wiki/Lucille_(guitar).

### rosetta — ADJUST
- Claims checked: overdriven electric guitar in gospel in the 1940s; many of the first rock and roll *guitarists* named her as their source.
- Problem: the 1940s distorted electric playing is well supported. But the people on record naming her are mostly singers and pianists: Little Richard, Johnny Cash (1992 Hall of Fame speech), Jerry Lee Lewis, and Elvis through Gordon Stoker. Chuck Berry is the guitarist usually cited. His “one long Sister Rosetta Tharpe impersonation” line is widely repeated but poorly sourced. “Many guitarists” overstates the record.
- Corrected detail: “Many early rock and roll musicians, from Little Richard to Johnny Cash, named her as an influence.”
- Sources: https://www.npr.org/2017/08/24/544226085/forebears-sister-rosetta-tharpe-the-god (NPR, Forebears: Sister Rosetta Tharpe); https://www.guitarworld.com/features/sister-rosetta-tharpe-electric-guitar-trailblazer (Guitar World); https://si.edu/newsdesk/snapshot/sister-rosetta-tharpe-gospel-electric-guitar-driven-rock-n-roll (Smithsonian snapshot); https://origins.osu.edu/milestones/march-2015-mother-rock-and-roll (Ohio State Origins, The Mother of Rock and Roll).

### p-bass — ADJUST
- Claims checked: 1951; named Precision because it had frets; “for the first time” a bass player could land in tune without years on an upright.
- Problem: the naming is supported by Premier Guitar and Fender historian Richard R. Smith, who also cites the tone and factory precision. “For the first time” is wrong as written: Paul Tutmarc’s Audiovox Model 736 (c. 1935–36) was a fretted, solid-body electric bass. It sold poorly. The Precision was the first mass-produced, widely adopted one.
- Corrected detail: “It was the first fretted electric bass to sell in numbers, so a bass player could land in tune without years on an upright.”
- Sources: https://www.premierguitar.com/articles/Escape_From_the_Dog_House_Fenders_Bass_Revolution (Premier Guitar, Escape from the Dog House); https://www.fender.com/articles/gear/legendary-lows-the-precision-bass-story (Fender, Legendary Lows); https://www.historylink.org/file/7479 (HistoryLink, Tutmarc and his Audiovox electric guitars); https://mopop.emuseum.com/objects/8245/audiovox-model-736-electric-bass-guitar-c-1935 (MoPOP, Audiovox 736).

### tab-old — ADJUST
- Claims checked: tablature is older than the guitar; 1500s lute players read lines for strings, with letters or numbers for frets.
- Problem: the second sentence is right for French, Italian and Neapolitan lute tablature. German tab had no lines. But the earliest lute tablatures date from about 1480–1500 (the Pesaro manuscript), while a four-course “guiterne” is mentioned around 1400. The first printed guitar music, Mudarra in 1546, was itself in tablature. Tablature is clearly older than the *modern six-string* guitar, but not than the guitar family.
- Corrected detail: “Tablature is older than the six-string guitar.”
- Sources: https://music.library.appstate.edu/node/46 (Appalachian State, Chronological List of Tablatures before 1500); https://www.cs.dartmouth.edu/wbc/lute/tab-intro.html (Dartmouth, introduction to Renaissance lute tablature); https://en.wikipedia.org/wiki/Alonso_Mudarra (Mudarra, 1546); https://theguitar-blog.com/wp-content/uploads/2012/07/the-four-course_guitar.pdf (the four-course guitar, Gerson reference c. 1400).

### meshuggah-four — ADJUST (minor)
- Claims checked: drummer’s hands in 4/4; guitars and kick loop an odd-length pattern; pattern cut short every 8 or 16 bars so it restarts together.
- Problem: this is supported by Lucas (MTO 2018), who cites Pieslak (2007): cymbal pulse and snare backbeat in 4/4, and riffs “cut off at the end of the hypermetrical segment”. But segments are “eight, sixteen, twenty-four, or thirty-two” bars.
- Corrected detail: “…cut short at the end of each section, usually 8, 16 or 32 bars, so it all restarts together.”
- Sources: https://mtosmt.org/issues/mto.18.24.3/mto.18.24.3.lucas.html (O. Lucas, “So Complete in Beautiful Deformity”, Music Theory Online 24.3); J. Pieslak, “Re-casting Metal: Rhythm and Meter in the Music of Meshuggah”, Music Theory Spectrum 29/2 (2007).

### eno-ambient — DISPUTED
- Claims checked: Eno put “ambient” on a record sleeve; 1978; “as ignorable as it is interesting”.
- Problem: the quote is confirmed from the *Ambient 1: Music for Airports* liner notes. The year is contested. The liner-note manifesto is dated September 1978, and AllMusic and uDiscover give a 1978 release. Wikipedia’s infobox gives February 1979, and The Great Rock Discography gives March 1979, per the Wikipedia talk page.
- Suggested wording: “Brian Eno’s sleeve notes for *Music for Airports*, written in 1978, put the word ‘ambient’ on a record.” Or drop the year.
- Sources: https://en.wikipedia.org/wiki/Ambient_1:_Music_for_Airports; https://www.wikipedia.com/wiki/Talk:Ambient_1:_Music_for_Airports (date discussion); https://www.allmusic.com/album/mw0000193717 (AllMusic); https://www.udiscovermusic.com/stories/brian-eno-music-for-airports-feature/ (uDiscover).

---

## Confirmed cards

| id | Claims checked | Sources | Note |
| --- | --- | --- | --- |
| a440 | London conference 1939 agreed A=440; 19th-c. A’s above 450 | https://en.wikipedia.org/wiki/A440_(pitch_standard); https://content.time.com/time/magazine/article/0,9171,931255,00.html (Time, 1939 report); https://en.wikipedia.org/wiki/Concert_pitch | May 1939, Broadcasting House. The organiser’s name varies (ISA or BSI). Old Philharmonic pitch was about 452.5, Vienna about 456, Austrian military about 460. |
| tuning-fork | 1711; John Shore; trumpeter | https://amhistory.si.edu/science/tuningfork.htm (Smithsonian NMAH); https://en.wikipedia.org/wiki/John_Shore_(trumpeter); https://www.whipplemuseum.cam.ac.uk/explore-whipple-collections/acoustics/historical-notes-brief-chronicle-tuning-fork (Whipple Museum) | Smithsonian says “generally credited”. Shore was Sergeant Trumpeter and also a lutenist. |
| dadgad | Davey Graham; early 1960s; Morocco; oud | https://en.wikipedia.org/wiki/DADGAD; https://en.wikipedia.org/wiki/Davey_Graham; https://www.guitarworld.com/lessons/how-play-dadgad-pioneer-davey-graham | Born in Hinckley, England. Most accounts say he worked it out *in* Morocco to play along with oud. Graham and Carthy each credited the other; the oud origin is the usual telling. |
| keith-five | open G; low string removed; five strings; G-D-B | https://www.premierguitar.com/digging-deeper-open-g-tricks; https://en.wikipedia.org/wiki/Open_G_tuning; https://openculture.com/2021/05/keith-richards-demonstrates-his-famous-5-string-technique.html | GDGBD. “Two fingers” is a flourish. |
| tritone-devil | phrase is real and old; ban is a myth; theorists warned singers off | https://www.catholic.com/magazine/online-edition/did-the-vatican-outlaw-the-devil-in-music; https://www.openculture.com/2021/10/the-medieval-ban-against-the-devils-tritone-debunking-a-great-myth-in-music-theory.html; https://www.medievalists.net/2025/12/medieval-church-tritone-devil/ | The phrase is attested from the early 18th c. (Werckmeister 1702 or Fux 1725), not medieval. “Old” is fine; don’t imply medieval. |
| cents | Ellis; 1880s; comparing world scales | https://en.wikipedia.org/wiki/Cent_(music); https://imslp.org/wiki/On_the_Musical_Scales_of_Various_Nations_(Ellis,_Alexander_John); https://nature.com/articles/031488a0.pdf (Nature, 1885 report) | Formally introduced in the 1885 paper “On the Musical Scales of Various Nations”. Wikipedia notes earlier use (1880, maybe 1875); “1880s” is defensible. |
| mode-names | Greek names; medieval scales differ; reattached early Middle Ages | https://en.wikipedia.org/wiki/Mode_(music); https://nerd.wwnorton.com/ebooks/epub/hwm10/EPUB/content/1.2.6-chapter02.xhtml (Norton, History of Western Music) | The names were attached in the 9th–10th c., notably by *Alia musica*. |
| glarean | 8 modes before 1547; Dodecachordon; Ionian, Aeolian | https://musiclib-exhibits.library.yale.edu/exhibits/histories/dodekachordon.html (Yale Music Library); https://en.wikipedia.org/wiki/Heinrich_Glarean; https://imslp.org/wiki/Dodecachordon_(Glareanus%2C_Henricus) | Basel, 1547. Four added: Aeolian and Hypoaeolian, Ionian and Hypoionian. |
| dorian-so-what | opens Kind of Blue; 16 bars D Dorian, 8 bars E♭ Dorian, 8 bars D | https://en.wikipedia.org/wiki/So_What_(Miles_Davis_composition); https://www.jazzadvice.com/jazz-standards/so-what/ | AABA form. |
| nashville | Neal Matthews (Jordanaires); late 1950s | https://en.wikipedia.org/wiki/Nashville_Number_System; https://en.wikipedia.org/wiki/Neal_Matthews_Jr.; https://countrymusichalloffame.org/artist/jordanaires/ | Exact year varies by source (1957–59). Charlie McCoy extended it in the 1960s. |
| giant-steps | three keys a major third apart; recorded 1959 | https://en.wikipedia.org/wiki/Giant_Steps_(composition) | B, G and E♭. Master take May 1959, released 1960. |
| pachelbel | one eight-note bass, start to finish | https://en.wikipedia.org/wiki/Pachelbel%27s_Canon; https://www.classicfm.com/composers/pachelbel/music/pachelbels-canon-d-facts/ | A two-bar, eight-note ground, 28 statements. |
| mayfield | taught himself; F♯ A♯ C♯ F♯ A♯ F♯; black keys; kept it all career | https://www.premierguitar.com/digging-deeper-curtis-mayfield; https://reverb.com/news/the-essential-alternate-tunings-of-8-groundbreaking-guitarists; https://www.guitarplayer.com/players/curtis-mayfield-and-the-power-of-a-deceptively-simple-groove | The piano-keys origin is Mayfield’s own telling. |
| metronome | Maelzel patent 1815; Winkel’s mechanism; Beethoven early | https://en.wikipedia.org/wiki/Metronome; https://www.lindahall.org/about/news/scientist-of-the-day/johann-nepomuk-maelzel/ (Linda Hall Library); https://www.smithsonianmag.com/legacy_blog/was-beethovens-metronome-wrong/ | French patent 14 Sept 1815, English patent Dec 1815. Winkel built his device c. 1814. Beethoven was the first notable composer to print marks (1815–17). |
| the-one | Brown drilled “the one”; space; funk grew from it | https://www.npr.org/2015/01/05/374818384/the-original-funky-drummers-on-life-with-james-brown; https://en.wikipedia.org/wiki/Funk; https://guitarworld.com/features/bootsy-collins-james-brown-said-son-just-slow-down-and-give-me-the-one | Mid-1960s. Bootsy quotes Brown directly. |
| leo-fender | never learned guitar; radio repairman; listened to players | https://www.fender.com/articles/behind-the-scenes/8-things-you-might-not-know-about-leo-fender (Fender); https://en.wikipedia.org/wiki/Leo_Fender | Fender Radio Service, Fullerton, 1938. He took piano and sax lessons as a boy. |
| humbucker | Seth Lover; Gibson; 1955; opposed coils; PAF decals | https://en.wikipedia.org/wiki/Seth_Lover; https://en.wikipedia.org/wiki/P.A.F._(pickup); https://reverb.com/news/interview-seth-lover-on-inventing-the-paf-humbucker-and-why-he-left-gibson-for-fender-bacons-archive | Filed 22 June 1955, granted 1959; decals from about 1957. Strictly, the coils have opposite polarity and are wired out of phase. Gretsch’s Ray Butts built a rival design at the same time. |
| you-really-got-me | Dave Davies; small amp; razor-slashed cone | https://en.wikipedia.org/wiki/You_Really_Got_Me; https://www.guitarplayer.com/guitarists/dave-davies-on-the-speaker-slashing-skills-that-thrilled-townshend-beck-page (Guitar Player) | A green Elpico, chained to a Vox AC30. Ray Davies has disputed the credit; Dave rejects that. |
| wah | accident; 1966; Brad Plunkett; Thomas Organ; tone circuit | https://en.wikipedia.org/wiki/Wah-wah_pedal; https://www.guitarworld.com/features/wah-pedal-history-evolution | Warwick Electronics/Thomas Organ. He was replacing the Super Beatle’s mid-boost switch with a potentiometer. Patent filed 1967. |
| django | fire 1928; fretting hand burned; solos with two fingers | https://en.wikipedia.org/wiki/Django_Reinhardt; https://www.npr.org/2010/01/22/122865782/django-reinhardt-100-years-of-hot-jazz | Caravan fire, 2 Nov 1928. |
| iommi | fingertips lost in factory; thimbles; lighter strings; tuned down | https://en.wikipedia.org/wiki/Tony_Iommi; https://ultimateclassicrock.com/tony-iommi-accident-guitar/ | Middle and ring fingers of his right (fretting) hand. Thimbles from a washing-up liquid bottle; banjo strings until light gauges existed. |
| robert-johnson | 29 songs; two sessions; 1936 and 1937 | https://en.wikipedia.org/wiki/Robert_Johnson_recordings; https://adp.library.ucsb.edu/index.php/talent/refer/254565 (Discography of American Historical Recordings) | San Antonio, Nov 1936 (3 days); Dallas, June 1937 (2 days). 29 songs, 41–42 takes. |
| charlie-christian | joined Goodman 1939; single-note “horn” lines; died at 25 | https://en.wikipedia.org/wiki/Charlie_Christian; https://www.okhistory.org/publications/enc/entry?entry=CH060 (Oklahoma Historical Society) | Joined Aug 1939; died 2 March 1942, aged 25. |
| wes-thumb | side of thumb; started to keep volume down at night; tone became his sound | https://en.wikipedia.org/wiki/Wes_Montgomery; https://guitarworld.com/blogs/ax-museum-wes-montgomery; https://downbeat.com/archives/detail/wes-montgomery-back-at-home-on-indiana-avenue/P1 | NPR says he described it in a 1968 TV interview, but I couldn’t read his exact words. Accounts vary between wife and neighbours. Low risk. |
| voyager | both tracks on the Golden Record; 1977; Voyager 1 in interstellar space | https://science.nasa.gov/mission/voyager/golden-record-contents/sounds/ (NASA); https://www.nasa.gov/news-release/nasa-spacecraft-embarks-on-historic-journey-into-interstellar-space/ (NASA) | Voyager 1 crossed on 25 Aug 2012. |
| travis | named after Merle Travis; thumb alternating bass; index finger melody | https://www.premierguitar.com/twang-101-travis-picking-essentials; https://en.wikipedia.org/wiki/Mose_Rager | Travis used a thumbpick plus index finger. He learned the style from Mose Rager and Ike Everly; it is named after him because he popularised it. |
| cotten | left-handed; right-handed guitar upside down; bass with fingers, melody with thumb; wrote “Freight Train” as a child | https://www.arts.gov/honors/heritage/elizabeth-cotten (NEA); https://www.smithsonianmag.com/smithsonian-institution/how-self-taught-guitarist-became-music-legend-libba-cotten-180984504/ (Smithsonian); https://en.wikipedia.org/wiki/Elizabeth_Cotten | Wrote it at 11 or 12 (c. 1904–06). |
| nylon | gut until the 1940s; wartime shortage; Albert Augustine, New York; Segovia tested | https://en.wikipedia.org/wiki/Classical_guitar_strings; https://en.wikipedia.org/wiki/Albert_Augustine_Ltd.; https://www.materialintelligencemag.org/nylon-collection/better-guitar-through-chemistry | Optional detail: Olga Coelho played nylon on stage in New York in Jan 1944. Segovia met Augustine in 1946; production c. 1947–48. Accounts disagree on whether Augustine was Danish or Dutch. |
| dreadnought | named after HMS Dreadnought; Martin first built it in 1916 | https://en.wikipedia.org/wiki/Dreadnought_(guitar_type); https://www.gear4music.com/blog/history-of-the-dreadnought-guitar/ | Built in 1916 for Oliver Ditson (Ditson brand); Martin-branded dreadnoughts from 1931. The name refers to the battleship type HMS Dreadnought created. |
| torres | Antonio de Torres; 1850s–60s; set size and shape | https://en.wikipedia.org/wiki/Antonio_de_Torres_Jurado; https://www.metmuseum.org/en/essays/the-spanish-guitar (The Met) | Larger body and fan bracing; a standard view. |
| b-bender | Gene Parsons for Clarence White; late 1960s; B up a whole step; pedal-steel bends | https://en.wikipedia.org/wiki/B-Bender; https://www.fender.com/articles/behind-the-scenes/pitch-perfect-a-history-of-the-b-bender (Fender); https://guitarplayer.com/gear/watch-clarence-white-demonstrate-his-innovative-b-bender-telecaster-in-1968 | 1968. Operated by pulling on the strap/neck. |
| jamerson | one plucking finger; “the Hook” | https://guitarworld.com/features/the-sound-and-style-of-motown-master-james-jamerson; https://en.wikipedia.org/wiki/James_Jamerson | Right index finger. |
| larry-graham | thumping and plucking to replace the drummer in his mother’s band | https://en.wikipedia.org/wiki/Larry_Graham; https://www.guitarworld.com/features/how-larry-graham-invented-slap-bass | Graham: “I was basically trying to play drums on the bass.” |
| jaco | pulled frets from his Jazz Bass; filled the slots; boat epoxy against roundwounds | https://ricksuchow.com/rebuilding-the-bass-of-doom-added-2-21 (Rick Suchow, Rebuilding the Bass of Doom); https://www.fender.com/articles/instruments/artist-signature-specs-jaco-pastorius-jazz-bass | Jaco’s own account: butter knife, Plastic Wood, Pettit Poly-Poxy. |
| carol-kaye | jazz guitarist; took bass when a player missed a session; thousands of 1960s LA recordings | https://en.wikipedia.org/wiki/Carol_Kaye; https://www.musicradar.com/news/guitars/interview-carol-kaye-the-queen-of-bass-508217 | Capitol, 1963. About 10,000 sessions over her career. |
| uke-arrival | 1879; Madeira; Ravenscrag; local makers within a decade | https://cultura.madeira.gov.pt/en/did-you-know-that-1/1135-%E2%80%9Cbraguinha%E2%80%9D-and-%E2%80%9Craj%C3%A3o%E2%80%9D-in-hawaii.html (Madeira regional culture office); https://www.metmuseum.org/toah/works-of-art/89.4.727 (The Met) | Nunes, Dias and Espírito Santo all came on the Ravenscrag (Aug 1879). |
| jumping-flea | “jumping flea”; one story is about fingers; Kalākaua was the last king and had it at court | https://www.metmuseum.org/toah/works-of-art/89.4.727 (The Met); https://www.history.com/articles/ukulele-origins-history | The card hedges correctly (“one story”). Liliʻuokalani, Kalākaua’s successor, was queen. |
| iz | single take; Honolulu studio; small hours; 1988 | https://www.npr.org/2010/12/06/131812500/israel-kamakawiwo-ole-the-voice-of-hawaii (NPR); https://en.wikipedia.org/wiki/Somewhere_Over_the_Rainbow/What_a_Wonderful_World | 3 a.m.; engineer Milan Bertosa: “one take”. |
| banjo-africa | gourd lutes of enslaved West Africans in the Caribbean and N. America; short drone string; down-picking | https://www.npr.org/2011/08/23/139880625/the-banjos-roots-reconsidered (NPR); https://en.wikipedia.org/wiki/Akonting; https://music.si.edu/spotlight/banjos-smithsonian (Smithsonian Music) | Rests on the akonting research, the leading but not settled view. |
| scruggs | joined Blue Grass Boys Dec 1945; drive; genre took band’s name | https://www.countrymusichalloffame.org/hall-of-fame/flatt-scruggs (Country Music Hall of Fame); https://www.npr.org/sections/therecord/2012/03/29/149575679/bluegrass-legend-earl-scruggs-has-died (NPR) | Opry debut 8 Dec 1945. |
| guido | 11th-c. monk Guido of Arezzo; syllables from a hymn whose lines each start a step higher | https://en.wikipedia.org/wiki/Ut_queant_laxis; https://christianhistoryinstitute.org/magazine/article/the-original-do--re--mi | Guido’s first syllable was “ut”; “do” replaced it in the 17th c. |
| sabbath-tritone | released Friday 13 Feb 1970; riff G, octave G, D♭ | https://en.wikipedia.org/wiki/Black_Sabbath_(song); https://www.kerrang.com/how-black-sabbath-redefined-heavy-music | UK release on Vertigo. Usually spelled C♯; same pitch. |
| master-csharp | first two albums in standard; Master of Reality (1971); some songs down three semitones | https://en.wikipedia.org/wiki/Master_of_Reality; https://en.wikipedia.org/wiki/Tony_Iommi; https://www.guitarplayer.com/guitarists/tony-iommi-on-the-black-sabbath-album-at-55 | “Children of the Grave”, “Lord of This World”, “Into the Void”. “Ever since” is a flourish. |
| blast-name | name from Birmingham mid-1980s; credited to Mick Harris; others earlier | https://en.wikipedia.org/wiki/Blast_beat; https://en.wikipedia.org/wiki/Mick_Harris | Napalm Death came from Meriden, near Birmingham. Harris joined in 1985. D.R.I. and Repulsion used the beat earlier. |
| d-beat-name | named after Discharge; Terry “Tez” Roberts; c. 1979 | https://en.wikipedia.org/wiki/D-beat; https://en.wikipedia.org/wiki/Discharge_(band) | Spellings “Tez” and “Tezz” both appear. Motörhead had a similar beat earlier. |
| rumble-1958 | 1958; holes punched in speaker; banned despite no words | https://en.wikipedia.org/wiki/Rumble_(instrumental); https://www.npr.org/2005/11/23/5024749/remembering-guitarist-link-wray (NPR) | Pencil holes, by Wray’s 1997 account. Banned in New York and Boston. |
| ramones-down | barre chords; constant downstrokes; punk and thrash trace to him | https://en.wikipedia.org/wiki/Downpicking; https://www.musicradar.com/news/james-hetfield-ramones-black-sabbath-guitar-metallica; https://www.guitar.com/news/music-news/kirk-hammett-downpicking-inspiration-johnny-ramone/ | Hetfield and Hammett both credit him. |
| mellotron-tape | tape keyboard; each key its own strip past a head; about 8 s | https://www.soundonsound.com/sound-advice/q-did-mellotrons-use-tape-loops-or-not (Sound On Sound); https://till.com/articles/Mellotron | Strips, not loops. |
| money-seven | mostly 7/4; hit single; solo in 4/4 | https://en.wikipedia.org/wiki/Money_(Pink_Floyd_song); https://ultimateclassicrock.com/pink-floyd-money/ | US Billboard Hot 100 #13 (Cash Box #10). |

---

## No dated or attributed claim (not web-checked; quick sanity check only)

- b-string: correct (G–B is the only major-third gap).
- twelfth-half: correct.
- octave-lower: correct (written C4 = A string fret 3; sounding C4 = B string fret 1).
- low-e-hz: correct (82.4 Hz and 41.2 Hz).
- harmonic-nodes: correct.
- third-sharp: correct (400 vs 386.3 cents, about 13.7).
- octave-eight: correct.
- penta-black-keys: correct.
- scales-2048: correct (2^11 = 2,048; see https://chromatone.center/theory/scales/study/, Ian Ring’s scale study).
- one-drop: correct.
- silence-counts: no claim.
- bends-in-tune: no claim.
- bass-octave: correct.
- my-dog: correct.
- uke-fifth-fret: correct.
- baritone: correct.
- low-g: correct (G3 to B3 is five semitones).
- banjo-drum: correct.
- fifth-string: correct.
- slow: no claim.
- fewer-notes: no claim.
- skank-polka: no dated claim. Note that drummers define the skank beat and the traditional blast beat inconsistently.
- downpick-even: no claim.
- phrygian-fret-one: correct.
- locrian-power: correct.
