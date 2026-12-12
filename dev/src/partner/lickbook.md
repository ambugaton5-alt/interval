# Interval · the partner’s lick book

The source of `licks.json`, the text Call and answer shows about what the partner just played. Build and check it
with `node dev/tools/lickbook.mjs dev/src/partner/lickbook.md licks.json partner.js` (stored as `lickbook.mjs.txt`;
drop the `.txt`).

Every lick in `LEX_SRC` (partner.js) has one entry here, and the build refuses a lick without one.

## Fields

- `line:` what it just played, in the notes it played. One or more; the screen picks one. Degree tokens in braces,
  written as in `LEX_SRC` ({b3}, {+1}, {-5}), become note names in the key or chord it played over. {chord} is the
  chord the lick sat on (for a lick into a change, the chord it lands on), {from} the chord before that, {key} the key.
  A natural degree the partner lowered to fit the scale ({3} in a minor key) is spelled as played.
- `about:` where it comes from and why it works. Two sentences, three at most. No note tokens.
- `try:` what to play back, hands first. No note tokens.
- `quip:` a dry line, optional. The screen shows one now and then, never two in a row.

Voice: Tess (dev/design/TESS_VOICE.md). The partner is “it”. Humour aims at the instrument, the notation, the genre
or the partner, never at the player. Curly quotes; ♯ and ♭ in prose.

## bl-box · The box bend
line: {5} and {b7}, then {b7} bent up to {1}, back to {b7}, and a long {5}.
about: Bending the ♭7 up a whole step to the root is one of the first bends blues players learn. The target is the root, so the ear knows exactly where the bend should stop, which makes it the easiest bend to hear in tune.
try: Answer with the same bend and hold the top for a full beat before you let it down. If the top sounds sour, the bend is short: push a little further rather than harder.
quip: It plays no new notes. It just reaches the old ones the long way round.

## bl-blue5 · The blue five
line: Up through {1}, {b3} and {4}, a quick hammer to {b5}, and straight back down to {1}.
about: The ♭5 turns the minor pentatonic into the blues scale. It passes between the 4th and the 5th and is almost never a place to stop, so this answer touches it and heads home.
try: Play the 4th and hammer onto the ♭5 a fret above without picking again, then pull back off. Keep the ♭5 short: held, it stops sounding blue and starts sounding lost.
quip: Music theory once nicknamed this interval the devil in music. Here it gets an eighth note, which seems fair.

## bl-trip · Down the box in threes
line: Triplets from {+1} down the box, {b7} and {5} twice over, then {4}, {b3} and home to {1}.
about: A shuffle is already built on triplets: its long-short eighths are two thirds and one third of a beat. Playing all three parts of the beat lines up with the drummer exactly and makes the line sound like it is rolling downhill.
try: Answer in plain eighth notes over the same notes. The contrast with its triplets is the point, and keeping the two rhythms apart is good practice on its own.

## bl-albert · The Albert King bend
line: {b3} bent up to {4} and held, then {b3}, {1}, down to {-b7} and back to {1}.
about: Albert King was known for wide, slow bends, and he made them upside down: he played a right-handed guitar flipped over, left-handed, so he pulled the strings toward the floor. Here the ♭3 bends up to the 4th, a tension note, and the line settles straight back onto the root: an answer.
try: Bend the ♭3 up a whole step slowly, so the rise takes most of the note, then let it fall back without picking again.
quip: Albert King called his Flying V Lucy. B.B. King called his guitars Lucille. Blues naming conventions run in a narrow band.

## bl-hammer · The hammer and back
line: {b3}, a hammer to {4}, back to {b3} and {1}, twice, in even eighths.
about: Hammer-ons and pull-offs let one pick stroke sound two notes, which is why a blues line played this way sounds smoother and a little lazier than the same notes picked.
try: Play the four notes picking every one, then again with the hammer-on and pull-off. Answer picked to push back, or smooth to agree with it.
quip: Repetition is half of the blues. The other half is also repetition, but over the IV chord.

## bl-release · Bend and release
line: {4}, {5} and {b7}, then a bend from {b7} up to {1}, let back down, and a long {5}.
about: Letting a bend back down without picking again is a release: one pick stroke, two pitches, and a smooth fall between them. Played slowly it sounds like a sigh, which suits a question.
try: Answer from the 5th it stopped on, or start your reply with a release of your own: bend first, pick, then let it down slowly.
quip: The note goes up, the note comes down. Physics, mostly.

## bl-ask5 · The question on the five
line: {1}, {b3}, {4}, then {4} bent up to {5} and left there.
about: Stopping on the 5th leaves a phrase open: it belongs to the tonic chord, but it is the chord tone furthest from the root. Blues singers end the first line of a verse the same way.
try: Answer by finishing on the root. Starting your reply on the note it stopped on makes the two phrases sound like one sentence.

## bl-curl · The curl
line: {b7}, {1}, then {b3} nudged up toward the major third, back to {1}, and a held {5}.
about: The blue third lives between the minor and the major third, and guitarists find it by bending the ♭3 a little, often less than a half step. The partner bends the full half step; on a real string a quarter step is just as idiomatic.
try: Over the I chord, bend the ♭3 slightly sharp and stop before it reaches the major 3rd. Over the IV chord the plain ♭3 already fits, because it is that chord’s ♭7.
quip: Standard notation has no clean way to write this note, which has not slowed anyone down.

## bl-high · Up top
line: High {+b3} and {+1}, rocking between {b7} and {+1}, then down to {5} and a hanging {4}.
about: Moving up an octave raises the intensity without adding a single new note. Ending on the 4th over the I chord leaves a tension unresolved, so the phrase works as a question.
try: Answer low. A reply from the bottom of the box that lands on the root gives the exchange a shape: high and open, then low and closed.

## bl-repeat · The same bend, three times
line: The same bend into {4}, three times running, then {b3} and home to {1}.
about: Repeating one bent note builds intensity without adding information, so the third bend sounds stronger than the first even though the notes are identical. The root lands harder for the wait.
try: Answer with a repeat of your own: one note three times, each a little louder or with a little more vibrato.
quip: Three identical bends: in a lesson that is a drill, on a stage it is a climax.

## bl-tbone · The jump-blues turn
line: Over the {chord}: {+1}, {6}, {5}, then {b3} hammered up to {3}, landing on {1}.
about: T-Bone Walker, one of the first players to put electric lead guitar at the front of a blues band in the 1940s, leaned on the 6th and on the move from the minor to the major third. Both are here, and both point toward the swing bands of his era.
try: Over the I chord, play the ♭3 and hammer onto the 3rd a fret above. Then try the same move over the IV chord and hear how much less it fits.
quip: T-Bone Walker also played the guitar behind his head and did the splits on stage, a decade or two before rock guitarists turned that into a career.

## bl-ninth · The ninth climb
line: Up the {chord}: {3}, {5}, {b7}, reaching {+2}, the ninth, and stepping down to {+1}.
about: Adding the 9th on top of a dominant seventh chord makes a ninth chord, the sound of jump blues and early rhythm and blues. Stepping from the 9th down to the root is a small resolution inside one chord.
try: Answer with the same arpeggio over the next chord. If the next chord is the IV, the whole shape moves up a fourth and still fits.

## bl-turn · The turnaround line
line: {+1} again and again while a line falls under it: {b7}, {6}, {b6}, down to {5}.
about: The last two bars of a twelve-bar are the turnaround, and a falling half-step line under a repeated root is one of its standard forms. Guitarists often play it as pairs of notes on neighbouring strings; here it is the same idea split into single notes.
try: Play the falling line on its own, ♭7, 6, ♭6, 5, one note a beat, then add the high root back between them.
quip: Two bars whose whole job is to point at bar one.

## bl-down · The fast way down
line: Sixteenths and eighths down the box from {+1}, through {b7}, {5}, {4} and {b3}, to a long {1}.
about: Mixing sixteenths with eighths in one descent keeps a fast line from sounding like a scale exercise: the short notes rush and the eighths pull it back, so it sounds spoken rather than drilled.
try: Answer slower. A run that ends on the root is a full stop, and a long note or two after it gives the band room.

## bl-home · The low road home
line: {b3}, {4}, {b3}, {1}, then down below the root to {-b7} and {-5}, and back up to {1}.
about: Dropping below the root before landing on it is how a bass player might end the phrase, and it gives the root more weight than arriving from above.
try: Answer from where it ended, low, and climb. A reply in a new register keeps the conversation from sounding like two people saying the same sentence.

## bl-rake · The rake
line: Two muted strings raked on the way in, then {1}, a half-step bend up into {b3}, back to {1}, and a held {5}.
about: A rake drags the pick across a couple of muted strings just before the real note: a percussive scrape that makes the note land harder. Albert King and Stevie Ray Vaughan both used it on their biggest notes.
try: Mute the strings with your fretting hand, rake across two of them toward the target and keep the motion going into the note, so the three sounds land as one gesture.
quip: Strictly, the first two sounds are mistakes made on purpose. A fair amount of the blues could be described the same way.

## bl-bb · The ninth bent to the third
line: {1}, then {2} bent up to {3}, back to {1}, {6}, and a long {1}.
about: Bending the 9th up to the major 3rd over the I chord comes from B.B. King’s corner of the neck, the cluster of notes around the root on the second string. It answers a minor-pentatonic phrase with something sweeter.
try: Find the root on the second string and the note two frets above it. Bend that one up two frets and you have the major 3rd.

## bl-maj6 · Major and minor at once
line: {1}, {2}, {b3} hammered up to {3}, then {5}, {6}, {5}.
about: Blues players mix the major and minor pentatonic all the time, and the hammer from the ♭3 to the 3rd is where the two meet. Over a dominant chord the major 3rd and the 6th sound sweet and the ♭3 sounds blue, and this line uses all three.
try: Play the major pentatonic over the I chord with the ♭3 as a hammer-on into the 3rd. Over the IV chord, leave the major 3rd out: there it clashes with the chord’s ♭7.
quip: Theory offers major or minor. The blues took both.

## bl-slide · The slide in
line: A slide up into the high {+1}, a triplet of {b7}, {+1} and {b7}, and down to {5}.
about: Sliding into a note from a fret or two below is the fretted cousin of slide guitar, the bottleneck sound of Elmore James and Muddy Waters. The slide makes the note arrive instead of just starting.
try: Start a fret or two below the target and slide into it on the beat without picking again.
quip: Proper slide guitar uses a glass bottleneck. The partner uses arithmetic.

## bl-hang · The hanging question
line: {b3}, {4}, {5}, {4}, then up to {b7}, left hanging.
about: Ending on the ♭7 over the I chord leaves the phrase unresolved: it is a chord tone of the dominant seventh, but it leans up at the root from a step below.
try: Answer from the ♭7: step up to the root and stop there.

## rk-page · The repeating triplet
line: {+1}, {b7}, {5} as a triplet, four times round without a break.
about: A short figure repeated against the beat is how a rock solo builds heat, and Jimmy Page leaned on this one: a pull-off triplet from the root down the box, played until the band has to do something about it.
try: Answer with a repeated figure of your own, in eighth notes instead of triplets, so the two rhythms rub against each other.
quip: Four times is a lick. Forty times is a guitar solo in 1971.

## rk-box · Box one, quickly
line: A quick turn through {5}, {b7}, {+1} and back, then {4} bent up to {5} and down to {b3}.
about: The first shape of the minor pentatonic, box one, sits under one hand position, so a lick like this can be fast without any shifting. The bend from the 4th to the 5th is the other bend every rock player keeps in the box, next to the ♭7 to the root.
try: Play box one up and down once, slowly, then answer using only its top three strings.
quip: Box one is where most guitarists learn to solo, and where a good many of them contentedly stay.

## rk-scream · The scream
line: A bend straight up to {+1}, down through {b7} to {5}, then {b7} bent and let back down.
about: Starting a phrase on a bend gives it a vocal attack, the guitar’s version of a singer starting high. Overdrive helps: distortion adds sustain, so a bent note keeps ringing while it moves.
try: Answer without bends. A plain line after a screaming one makes both sound more like what they are.

## rk-run · Up the box and back
line: Straight up the box in eighths, {1}, {b3}, {4}, {5}, {b7}, {+1}, then back to {b7} and {5}.
about: Walking up the pentatonic box in order is a scale, and it only becomes a lick when it turns around and stops somewhere on purpose. Here it stops on the 5th, which keeps the phrase open.
try: Answer by coming back down the same notes and ending on the root, so the two phrases make one arc.
quip: A scale exercise with a better haircut.

## rk-bendask · The question bend
line: {4}, {5}, {b7}, then {4} bent up to {5} and dropped to {b3}.
about: Ending on the ♭3 leaves the phrase hanging: over the I chord it is a blue note, so it does not sound finished until something follows it.
try: Answer by starting on the ♭3 it left you and moving to the root, or bend that ♭3 slightly sharp for the blue third.

## rk-dotted · Long-short
line: Dotted rhythms between {5} and {b7}, then a bend up to {+1} and a held {b7}.
about: A dotted eighth and a sixteenth make a long-short limp that sits between straight eighths and swing. Reach for it when two notes have to pass for a riff.
try: Answer with the same rhythm on different notes. Rhythm is easier to hear as a reply than pitch is.

## rk-fours · Fours down the box
line: Sixteenths in groups of four, {+1} {b7} {5} {4}, then {b7} {5} {4} {b3}, landing on {1}.
about: Grouping a run into fours, each group starting one note lower, is a sequence. The ear can follow a fast line built this way because it hears the shape repeat before it has caught every note.
try: Play the first group of four slowly, then start the same shape one note lower. Once that feels even, the whole run is the shape twice.
quip: Fours, threes, sixes: the arithmetic changes, the box stays exactly where it was.

## rk-unison · The unison bend
line: {5} reached with a bend, then the same {5} fretted, then a bend into {4} let back down.
about: A unison bend matches a bent note on one string to the same pitch fretted on the next string up. Played together the two notes beat against each other until the bend is in tune, and that wobble is a large part of the sound. The partner plays them one after the other.
try: Fret the 5th on the higher string, bend the 4th on the lower string up to meet it, and stop when the wobble between them disappears.
quip: The only part of guitar playing with a built-in tuning meter: if it wobbles, the bend is not there yet.

## rk-climb · The climb to the octave
line: Up the box with a step back each time, {1} {b3} {4} {b3} {4} {5} {b7}, and a bend up to the high {+1}.
about: Two steps forward and one back is slower than a straight scale, so the line sounds like it is working its way up, and the bend at the top arrives with more weight.
try: Answer from the top and come down in the same two-forward-one-back pattern.

## rk-berry · The Chuck Berry bend
line: {4} bent up to {5}, then {+1}, three times over, and a closing {b7}.
about: Chuck Berry built many of his intros on double stops: a bent note on one string against a held note on the next. This is that idea pulled apart into single notes, the bend and the root taking turns.
try: Play the bend and the root together as a double stop, then answer by alternating them the way the partner did.

## rk-threes · Threes down the box
line: Sixteenths in groups of three from {+1}: {+1} {b7} {5}, {b7} {5} {4}, {5} {4} {b3}, {4} {b3} {1}, landing on {-b7}.
about: Groups of three inside a run of sixteenths cross the beat: each group starts in a different place, so the accent rolls across the bar. It makes a pentatonic run sound busier than its tempo.
try: Play the first group of three, then the same shape a note lower, slowly. Accent the first note of each group and the cross-rhythm comes out on its own.
quip: Groups of three in a bar of four: arithmetic as a performance technique.

## rk-pedal · The pedal
line: {1} again and again under a moving line: {5}, {b7}, {+1}, {b7}, then out on {5}.
about: A pedal point repeats one note while others move against it. On guitar the pedal is often an open string, which lets the fretting hand roam while the low note keeps the key in place.
try: In E or A, use the open string as your pedal and move fretted notes on the next string up.

## rk-stuck · The held bend
line: A bend up to {+1}, picked again twice while held, then {b7} and {5}.
about: Holding a bend and picking it again repeats the note without letting it fall back, so the tension stays up for the whole phrase.
try: Bend, pick, keep the bend, pick again. If the pitch sags between picks, the fretting fingers are relaxing with the pick.

## mt-threes · Threes up the scale
line: Sixteenths in rising groups of three from {1}: {1} {2} {b3}, {2} {b3} {4}, and on up to {b6} and {5}.
about: A three-note sequence through the natural minor is a staple of metal picking, in exercises and in solos. The pattern is simple, so the speed is where the effect lives.
try: Play it at half speed with strict alternate picking. The picking pattern flips on every group, down-up-down then up-down-up, and that flip is the hard part.

## mt-harm · The harmonic minor turn
line: Around the top of the scale: {5}, {b6}, {7}, {+1}, back through {7} and {b6} to {5}.
about: The harmonic minor raises the 7th of the natural minor a half step, leaving a gap of a step and a half between the ♭6 and the 7th. Baroque composers and neoclassical metal players lean on that gap for the same reason: it pulls hard toward the tonic.
try: Answer with the same notes in a different order. The step and a half between the ♭6 and the 7th is the part to keep.

## mt-sext · The flurry
line: Sextuplets falling from {+1} through {b7} and {b6}, round and down to {5} and a held {4}.
about: Six notes to a beat is the speed where single notes blur into a texture. What matters is that they keep falling, and the held note at the end gives the ear something to hold on to.
try: Answer with one long note. After a flurry, a single held pitch with wide vibrato is a strong reply.
quip: Six notes a beat: the speed at which the audience stops counting and starts nodding.

## mt-pedal · The pedal point
line: {5} on every other sixteenth, with {+1}, {+b3}, {b7} and {b6} moving above it.
about: Alternating a fixed note with a moving one is a pedal point, a device Bach used in his preludes and 1980s metal guitarists borrowed wholesale. Played fast, one string sounds like two lines at once.
try: Pick the pedal note with a downstroke every time and the moving notes with upstrokes; the alternation keeps the two lines distinct.
quip: Baroque counterpoint, at a volume the Baroque never had to consider.

## mt-gallop · The gallop
line: The gallop rhythm, an eighth then two sixteenths, on {1} and {b3}, then {4} and a held {5}.
about: Eighth, sixteenth, sixteenth is the gallop, the rhythm Iron Maiden made a trademark. On guitar it is usually palm-muted, with a downstroke on the eighth, which is where the horse comes from.
try: Answer with the gallop on a single palm-muted note and change pitch only on the last note.

## mt-wide · The wide bend
line: A high bend up to {+b3}, then {+2}, {+1} and a long {7} with wide vibrato.
about: Metal vibrato is wider than blues vibrato, often close to a half step either side, and a long note at the end of a phrase is where it shows. Ending a step or a half step below the tonic leaves the phrase leaning on it.
try: Answer with vibrato as wide as you can keep in time: let it pulse with the beat, not faster.

## mt-phryg · The Phrygian gallop
line: {1}, {1}, {b2}, {1}, then {b3} and {b2} back down to {1}, and a low {-5}.
about: The ♭2, a half step above the tonic, is the sound of the Phrygian mode and a good deal of heavy metal: it gives the key a darker lean than the natural minor has. Kept on the weak sixteenths, it sounds menacing without sounding wrong.
try: Palm-mute the tonic and hammer onto the ♭2 a fret above it. Answer with the same rhythm and a ♭2 of your own.
quip: One fret of difference between a pop song and a metal album.

## mt-dim · The diminished sweep
line: Over the {chord}: {3}, {5}, {b7}, up to {+b2}, then back down the same notes to {3}.
about: The 3rd, 5th, ♭7 and ♭9 of a dominant chord make a diminished seventh arpeggio, built entirely of minor thirds. Because of that symmetry the same shape repeats every three frets, which is why neoclassical players love to sweep it up the neck.
try: Learn one shape of the arpeggio, then move it up three frets: the same four notes, in a new order.
quip: Four notes, all equally far apart, so none of them is in charge. Theory calls this ambiguous. Guitarists call it convenient.

## mt-sweep · The minor sweep
line: Up the {chord} and back: {1}, {b3}, {5}, {+1}, {+b3}, and down again to {1}.
about: A sweep is a chord strummed very slowly: one note per string in a single, continuous pick stroke. Each finger lifts as soon as its note has sounded, so what comes out is a line and never a chord.
try: Play the arpeggio slowly in one pick motion across the strings, and mute each note as the next one sounds. If it rings like a chord, the fingers are lifting too late.

## jz-bebop · Down to the third
line: Down the scale from {+4} over the {from}, chord tones on the beats, landing on {3}, the third of the {chord}.
about: Bebop players thought hard about which notes fall on the beat. Here the beats get the ♭7, 5th, 3rd and root of the dominant chord, and the line keeps falling until it lands on the 3rd of the next chord, the note that names it major or minor.
try: Answer by starting on the 3rd it landed on and going up. Arriving on a chord tone on the beat is the habit worth copying.

## jz-encl · Closing in
line: Over the {from}: {-7}, {2}, {4}, {b6}, the ♭9 arpeggio, then {5}, {4}, {2} and a chromatic {#2} into {3} of the {chord}.
about: Approaching a target from both sides, above and then below, is an enclosure. Jazz players use it to make an arrival on a chord tone sound aimed: the ear hears the target coming before it lands.
try: Pick a chord tone of the next chord and play the note a half step above it, then the note a half step below, then the target on the beat.
quip: Two wrong notes and then a right one, in that order, is a surprisingly respectable career in jazz.

## jz-b9 · The ♭9 arpeggio
line: Up from {7}, the third of the {from}: {2}, {4}, {b6}, then down through {5}, {4}, {2} and {-7}, resolving to {1}.
about: Starting an arpeggio on the 3rd of a dominant chord gives its 3rd, 5th, ♭7 and ♭9 with no root at all. The ♭9 is the tension, a half step above the root, and the line lets it fall straight back.
try: Play a diminished seventh arpeggio from the 3rd of any dominant chord. The highest of its four notes is the ♭9, the one to resolve.
quip: The same four notes make the diminished seventh chord that silent-film pianists played when the villain walked in.

## jz-iiVI · Through the ii–V
line: Two bars of eighths through the ii and the {from}: up an arpeggio from {4}, down the scale, round the ♭9, onto {5} as the {chord} arrives.
about: The ii–V–I is the commonest progression in jazz standards, so a line that runs the whole way through it is vocabulary players keep ready in every key. The first bar outlines the ii chord; the second turns the V into a V7♭9.
try: Learn the line in one key, then move it through all twelve, a fourth at a time. That is how jazz players have always learned lines.
quip: Somewhere, right now, a jazz student is playing this in G♭. Spare a thought.

## jz-short · The short ii–V line
line: Into the {chord}: {2}, a chromatic step to {b2}, down to {-7}, up through {2} and {4}, and {#2} into {3}.
about: Chromatic passing notes between chord tones are the glue of bebop lines. Each sits off the beat and moves on by a half step, so the ear hears it as on the way somewhere, never as a wrong note.
try: Add one chromatic passing note to a line you already know: off the beat, between two chord tones a whole step apart.

## jz-thelick · The Lick
line: Over the {chord}: {1}, {2}, {b3}, {4}, {2}, down to {-b7} and back to {1}.
about: This seven-note phrase turns up in so many jazz solos that it became a running joke among musicians, known simply as the Lick. Its moves are pure vocabulary: up the scale, a skip back, a dip below the root and home.
try: Answer with it. If the partner plays the Lick, quoting it straight back is the expected response.
quip: There are video compilations of this phrase. Several. They are long.

## jz-dom · Up to the ♭9
line: Over the {chord}: {3}, {5}, {b7}, up to the ♭9, {+b2}, then down through {+1} and {b7} to {5}.
about: Adding the ♭9 to a dominant chord turns up the tension just before a resolution. Played from the 3rd, the 3rd, 5th, ♭7 and ♭9 outline a diminished seventh chord sitting on top of the dominant.
try: Over a dominant chord, start on its 3rd and climb in minor thirds, three frets at a time. Four notes later you are on the ♭9.

## jz-maj · The major-ninth climb
line: Over the {chord}: {3}, {5}, {7}, up to {+2}, back through {+1} and {7}, and a hanging {6}.
about: Arpeggiating from the 3rd of a major seventh chord spells a minor seventh chord a third higher, which puts the 7th and 9th on top. Many jazz players think of the major-ninth sound this way, as one chord sitting on another.
try: Over a major chord, play the minor seventh arpeggio that starts on its 3rd. Over C, that is E minor seven.

## jz-dorian · The Dorian sixth
line: Over the {chord}: {1}, {2}, {b3}, {5}, {b7}, then {6}, {5} and {4}.
about: The Dorian mode is the natural minor with a raised 6th, and that one note is the colour of a minor ii chord in jazz and of a lot of funk. The line saves it for late, so it stands out.
try: Answer with a minor line that leans on the 6th. If it sounds sour, it is the ♭6: raise it a fret.

## jz-minask · The minor arch
line: Over the {chord}: {4}, {5}, {b7}, up to {+2}, the ninth, and down to {+1}.
about: Over a minor chord the 9th is a colour rather than a clash, so a line can lean on it. Here it passes through on the way to the root, a small arch inside one chord.
try: Answer by starting on the 9th and coming down the other side of the chord, through the ♭7 and the 5th.

## jz-1235 · One, two, three, five
line: Over the {chord}: {1}, {2}, {3}, {5} up, then {b7}, {5}, {3}, {2} back down.
about: Short four-note cells like 1–2–3–5 were a favourite building block of John Coltrane, who moved them through fast chord changes. Because the cell is short, it can move to a new chord every two beats.
try: Play the 1–2–3–5 cell over each chord of a progression in turn, starting on each new root.
quip: Four notes. In the right hands, enough for an album.

## jz-enc3 · The chromatic enclosure
line: Over the {chord}: {4}, a half step above the third, then {#2}, a half step below, and onto {3}.
about: A chromatic enclosure surrounds a target with its neighbours a half step either side. Played as a pickup, it makes the target land on the beat sounding aimed.
try: Pick the 3rd of any chord. Play the fret above it, the fret below it, then the 3rd itself on the beat.
quip: The notes on either side are wrong, which is exactly why the one in the middle sounds so right.

## jz-encm · The diatonic enclosure
line: Over the {chord}: {4}, then {2}, closing in on {b3}.
about: An enclosure built from scale notes uses the note above and the note below the target in the key, so the steps can be a whole step on one side and a half step on the other. It is subtler than the chromatic version and works at any tempo.
try: Find the ♭3 of a minor chord and play the scale note above it and the scale note below it before landing.

## jz-down · The fast descent
line: Sixteenths falling from {+3} over the {chord}, through {+1} and {7}, to {5} and a final {3}.
about: A run that falls from a high chord tone to a lower one, with the scale in between, fills a beat or two without leaving the chord. Ending on the 3rd keeps the chord’s colour in view.
try: Answer with the same shape upward: start on the 3rd and run up to the 3rd an octave higher.

## jz-guide · Guide tones
line: Three notes: {2}, then {4}, the ♭7 of the {from}, falling a half step to {3}, the third of the {chord}.
about: The 3rd and 7th of each chord are its guide tones: they decide its quality, and in a ii–V–I they move by step from one chord to the next. A line made only of guide tones already sounds like the changes.
try: Over a ii–V–I, play only the 7th of each chord, then only the 3rd, holding each for the whole bar. The line you get moves by step.
quip: Three notes. Jazz has longer solos, but few that explain more.

## jz-bebop8 · The bebop scale
line: Down from {5} over the {from}, with {#4} slipped in between {5} and {4} so the chord tones fall on the beats, landing on {-5} as the {chord} arrives.
about: The bebop dominant scale adds one chromatic note, between the root and the ♭7, to the Mixolydian mode. That makes eight notes to the octave, so a run down it in eighths puts a chord tone on every beat.
try: Run down the Mixolydian mode in eighths from the root of a dominant chord and notice what lands on the beats. Then add the passing note between the root and the ♭7 and run it again.

## jz-m9 · The minor-ninth fall
line: Down the {chord} from the ninth: {+2}, {b7}, {5}, {b3} and {1}.
about: Starting an arpeggio from the 9th puts the colour first and the root last, the reverse of how most players learn chords, and a good way to make an arpeggio sound like a melody.
try: Play a minor seventh arpeggio downward from the 9th, then answer upward from the root to the 9th.

## jz-appr · Approach notes
line: Over the {chord}: {#4} slips up to {5}, {#2} slips up to {3}, then {5} and {b7}.
about: An approach note sits a half step below a chord tone and moves straight to it. It is the simplest chromatic device in jazz, and it works on any chord tone as long as the approach is off the beat and the target is on it.
try: Choose two chord tones and approach each from a fret below, with the approach on the off-beat.


## jz-alt · The altered approach
line: Over the {from}: {b7}, {b6}, {5} and {4}, then a half step down into {3}, the third of the {chord}.
about: Over a dominant chord these four notes are its ♯9, its ♭9, its root and its ♭7: the two altered notes first, then two plain chord tones before the landing. Sixteen of the 78 players transcribed in the Weimar Jazz Database play it note for note, Charlie Parker, Dizzy Gillespie and Sonny Rollins among them.
try: From the root of a dominant chord, play three frets above it, one fret above it, the root, then two frets below it. One more fret down is the 3rd of the chord it resolves to, and that note belongs on the beat.
quip: A chart writes this chord as V7alt, which is notation for “you know what to do”.

## jz-hmaj · Third, ♭9, home
line: From {7}, the third of the {from}, down to {b6}, then {5} and {4}, and a half step into {3} of the {chord}.
about: The 3rd of a dominant chord dropping to its ♭9 is the harmonic minor scale, borrowed for one beat. The ♭9 sits a half step above the root and falls onto it, so the tension is over almost as soon as it is heard. Thirteen players transcribed in the Weimar Jazz Database play these five notes exactly, from Benny Carter to Wayne Shorter.
try: On a dominant chord, play its 3rd, then the note a fret above its root, then the root. That three-note fall is the idea; the last two notes only walk it home.

## jz-hmin · Third, ♭9, into minor
line: From {7}, the third of the {from}, down to {b6}, {5} and {4}, landing on {b3}, the minor third of the {chord}.
about: The 3rd-to-♭9 fall again, resolving to a minor chord: the last note drops a whole step where the major version drops a half. In a minor key the ♭9 of the V chord is a note of the scale, so nothing in this line is borrowed. Ten players transcribed in the Weimar Jazz Database play it, John Coltrane and Joe Henderson among them.
try: Play it over the V chord of a minor key, then again with the last note one fret higher, into a major chord. That fret is the whole difference between the two.

## jz-altdown · The altered descent
line: Down the {chord} from {b6}: {5}, {4}, {3}, a skip to {b2}, then {1} and a held {-b7}.
about: A dominant scale with its 6th and 2nd both lowered, so each altered note sits a half step above a chord tone and falls onto it. The 5th, 3rd and root land on the beats with the altered notes between them, which is why the line sounds tense and still spells the chord. Eleven players transcribed in the Weimar Jazz Database play all seven notes, Dexter Gordon, Clifford Brown and Fats Navarro among them.
try: Find the 5th of a dominant chord and start a fret above it, off the beat. If the line gets away from you, the notes on the beats are only 5th, 3rd, root.

## jz-pass · The chromatic walk down
line: Over the {chord}: from {2} down to {-b7} one fret at a time, through {b2}, {1} and {-7}.
about: Five notes, each a half step below the last, from the 9th of a dominant chord to its ♭7. The 9th, the root and the ♭7 fall on the beats; the two notes between them are passing through, and the ear lets them. Of the 78 players transcribed in the Weimar Jazz Database, 31 play it exactly, from Sidney Bechet to Chris Potter.
try: On one string, start two frets above the root of a dominant chord and walk down four frets in even eighths. If the root lands with your foot, it is in the right place.

## jz-round · Round the root and up
line: Over the {chord}: {2}, down to {-7}, up to {1}, then on through {2}, {b3} and {4} to {5}.
about: The first three notes are an enclosure of the root: the note above it, the note a half step below it, then the root. From there the line climbs the minor scale to the 5th, with the root, the ♭3 and the 5th on the beats. Thirteen players transcribed in the Weimar Jazz Database play all seven notes, and twenty play the first six.
try: Play the note two frets above a minor chord’s root, the note one fret below it, then the root. Once that lands cleanly, add the climb.

## jz-third7 · The arpeggio from the third
line: Up from {b3} of the {chord}: {5}, {b7}, {+2}, and {+4} left hanging.
about: Thirds stacked from the ♭3 of a minor chord give its ♭3, 5th, ♭7, 9th and 11th, and never touch the root. The first four are a major seventh chord in their own right, which is why jazz players often treat a minor chord as the major seventh chord a minor third above it. Eleven players transcribed in the Weimar Jazz Database play these five notes, Charlie Parker and John Coltrane among them.
try: Over A minor, play a C major seven arpeggio from C and go one third further, to D. The band already has the A.

## jz-over · Over the top
line: Up the {chord} from {5}: {6}, {7}, over the root to {+2}, back to {7} and home on {+1}.
about: The line climbs to the major 7th, steps over the root to the 9th, drops back to the 7th and only then lands. That is an enclosure of the root, reached from underneath. Fourteen players transcribed in the Weimar Jazz Database play it note for note, Miles Davis, Charlie Parker and John Coltrane among them.
try: Climb the 5th, 6th and 7th of a major chord and stop one note short of the root. Then play the note above the root, the note below it, and the root on the beat.
quip: Six notes to arrive one fret from where the third one already was.

## jz-circle · Circling the root
line: Over the {chord}: {-7}, {2}, {-7} again, then {1} and on up through {2} to {3}.
about: The 7th below the root and the 2nd above it take turns before the root arrives, so both neighbours have been heard by the time it lands. The line then walks on to the 3rd, the note that names the chord major. Fourteen players transcribed in the Weimar Jazz Database play these six notes, Coleman Hawkins, Miles Davis and Eric Dolphy among them.
try: Start a fret below the root of a major chord, on the off-beat. If the root falls on a beat, the rest of the line places itself.

## fk-pocket · The pocket
line: Sixteenths with holes in them: {1}, {b3}, {4}, {5}, then {b3} and {1}.
about: In funk the rests are as deliberate as the notes. A line on the sixteenth-note grid with gaps in it locks to the hi-hat, and the gaps let the drums and bass be heard.
try: Answer with fewer notes than it played, on the same grid. Count “one-e-and-a” out loud and place each note on a syllable.
quip: Funk is mostly an argument about where the notes are not.

## fk-push · The push
line: Off-beat sixteenths around {1}: {b7}, {1}, {b3}, {1}, {4}, {b3}, {1}, and a {5} that lands late.
about: Starting a line on the last sixteenth before a beat pushes it forward, and funk players use that to make a line feel urgent without speeding up.
try: Start your answer on the “a” before a beat, the last sixteenth, and resolve onto the beat.

## fk-dom · The Mixolydian pocket
line: Over the {chord}: {3}, {5}, {b7}, {5}, then {6}, {b7} and {+1}, settling on {5}.
about: Funk often sits on one dominant chord for bars at a time, and the Mixolydian mode, the major scale with a ♭7, is its home. The 6th gives the line a brighter edge than the pentatonic alone.
try: Answer using only the 3rd, 5th, 6th and ♭7 of the chord. In funk, four notes are plenty.

## fk-ghost · Ghost notes
line: {1}, {b3}, {4} and {b3}, with a muted ghost note on every other sixteenth.
about: A ghost note is a muted, percussive hit with almost no pitch. Funk guitarists fill the sixteenth grid with them so the hand never stops moving, and the pitched notes pop out of the scratch.
try: Keep your picking hand moving in constant sixteenths and let the fretting hand choose which strokes sound: ease the pressure for a ghost, press down for a note.
quip: The notes with no pitch are the busiest ones in the bar.

## fk-hit · The hit
line: A short shot at the {chord}: {b7}, {+1}, {b7}, {5}, {6}, and out.
about: Short phrases that start after the beat and stop early are how funk horn sections play, and guitarists borrow them. The empty rest of the bar is what makes the hit land.
try: Answer with an equally short phrase, then leave a gap of the same length.

## fk-6 · The sixth, funk style
line: Over the {chord}: {5}, {6}, {5}, then {b3}, {1}, {b3} and {1}.
about: The major 6th over a minor chord is the Dorian sound, and in funk it is often the only note that separates a line from the plain minor pentatonic. One note, and the line sounds Dorian rather than minor.
try: Over a minor chord, add the 6th to the minor pentatonic: once a phrase, so it stays a colour.

## fk-chank · Root and scratch
line: {1} picked, scratched, scratched, then {b7}, {5}, {b7}, and back to {1}.
about: Funk rhythm guitar is often one note and a lot of muted strokes. The muted strokes keep the time, and the few pitched ones are the part.
try: Play sixteenths on the root with your picking hand and let only every third or fourth stroke ring.
quip: Most of these notes have no pitch. The bar would fall apart without them.

## fk-oct · The octave pop
line: {1} and the octave above it, back to {1}, then {b7}, {5}, {b3}, and home.
about: Jumping between a note and its octave is a bass player’s move that funk guitarists borrowed. It makes a line sound busier without adding a new pitch.
try: Play the root, then the same note two strings higher and two frets up (three frets if the jump crosses the second string). Answer using the octave jump at least twice.

## fk-ninth · The ninth on top
line: Over the {chord}: {5}, {b7}, {+1}, then the ninth, {+2}, on the beat, and back down to {b7}.
about: The dominant ninth chord is a funk staple, and putting the 9th on the beat in a lead line borrows its colour: high, bright, a whole step above the root.
try: Find the 9th a whole step above the root and land on it on a beat.

## fk-curl · The curl, funk style
line: Over the {chord}: {b3} hammered up to {3}, then {5}, {b7}, {5} and {1}, in sixteenths and eighths.
about: The move from the ♭3 to the 3rd is blues vocabulary. Funk keeps it but plays it short and on the sixteenth grid, so it sounds like a scratch rather than a sigh.
try: Hammer from the ♭3 to the 3rd as fast as you can and keep the notes after it short.

## fk-stab · Stabs
line: Short stabs with space between: {b7}, {+1}, then {b7}, {5}, {6}, and a final {5}.
about: Stabs are short, accented notes with silence around them. In funk they line up with the snare or the horn hits, and the silence matters as much as the stab.
try: Answer with three short notes and no more, and mute each one with your fretting hand the moment it sounds.

## cw-hammer · The country hammer-on
line: {b3} hammered up to {3}, then {5}, {6}, {5} and {3}, landing on {1}.
about: Hammering from the ♭3 to the 3rd is the country version of the blues curl: the same two notes, played fast and bright instead of bent and slow. Followed by the major pentatonic, it is a core sound of country lead guitar.
try: Answer with the hammer-on from the ♭3 to the 3rd and end on a different note of the major pentatonic.
quip: Same two notes as the blues. Different hat.

## cw-steel · The pedal-steel bend
line: Over the {chord}: {2} bent up to {3} and held, then {2}, {1}, down to {-6} and back to {1}.
about: A pedal steel guitar bends notes inside chords with pedals and knee levers, and country guitarists imitate it by bending one note while others ring. The bend from the 2nd to the 3rd is the classic, because it turns a suspended sound into a major chord.
try: Bend the 2nd up to the 3rd slowly, so the bend takes most of a beat. A steel player’s bends are smooth, never snapped.

## cw-run · The run down
line: Sixteenths falling from {6} through {5}, {3}, {2}, a quick {b3} to {3}, and down to {1} and {-6}.
about: Country players fill gaps with fast runs down, and the ♭3 to 3rd move in the middle keeps this one from sounding like a scale.
try: Answer with a run going the other way, from the 6th below the root up to the 5th.

## cw-chicken · Chicken pickin’
line: Over the {chord}: {5}, a muted pop, {5}, then {3}, a pop, {3}, landing on {1}.
about: Chicken pickin’ uses pick and fingers together, with notes muted the instant they sound so they cluck. James Burton and Albert Lee are two of the players most associated with it.
try: Snap each note with a finger so the string slaps the frets, and mute it with the fretting hand straight afterwards.
quip: The technique is named after the noise. The noise is named after a chicken. Nobody consulted the chicken.

## cw-dom · The dominant twang
line: Over the {chord}: {+1}, {6}, {5}, {3}, then {b3} hammered to {3} and down to {1}.
about: Country lines over dominant chords use the major pentatonic plus the blue third, which keeps them bright where a blues line over the same chord would turn dark.
try: Over a dominant chord, answer with the major pentatonic and one ♭3 to 3rd hammer-on.

## cw-ask · The bend to the sixth
line: Up the scale, {1}, {2}, {3}, {5}, then {5} bent up to {6} and left ringing.
about: Ending on the 6th over a major chord sounds open and unresolved: a gentle question rather than a tense one.
try: Answer by coming down from the 6th to the root through the major pentatonic.

## cw-grun · The bluegrass run
line: {2}, {b3} hammered to {3}, up to {5} and {6}, then back down through {5} and {3} to {1}.
about: This shape is close kin to the bluegrass “G run”, the phrase Lester Flatt used to close vocal lines, which climbs chromatically through the ♭3 to the 3rd before falling home. Bluegrass guitarists play it on nearly any song that holds still long enough.
try: Play it in G with open strings, where it was born, then take it to other keys with a capo.

## cw-roll · The banjo roll
line: Over the {chord}: {5}, {3}, {1}, round and round three times, rising to {+1}.
about: Bluegrass banjo plays rolls, fixed patterns of three fingers across the strings, and guitarists borrow the sound by picking across neighbouring strings in the same repeating shape. Three notes in a grid of four also make the accent roll over the beat.
try: Pick the three notes on three neighbouring strings with a fixed finger pattern and let them ring into each other.
quip: The banjo’s idea, on an instrument with one more string and far fewer jokes made about it.

## cw-snap · The snap
line: {5}, a muted pop, then {6}, {5}, another pop, {2} and {1}.
about: Muted pops between pitched notes give a country line its snap. The mutes are rhythm and the notes are melody, played by the same hand.
try: Answer with one note per beat and a muted pop on every off-beat.

## cw-twang · Hammer and pull
line: {5} hammered up to {6}, back to {5} and {3}, a pull-off to {2}, then {3} again and down to {1}.
about: Hammer-ons and pull-offs make a line roll without extra pick strokes, which is why country players use them in fast passages: the picking hand saves its effort for the notes that need snap.
try: Pick only the first note of each pair and let the hammer or the pull sound the second.

## sl-sing · The sung line
line: {5}, {6}, up to {+1}, back through {6} and {5}, and a long {3}.
about: Soul guitar copies singers: few notes, from the major pentatonic, held long enough to be sung. A line you can hum back is the test.
try: Sing your answer before you play it, then play what you sang.

## sl-run · The gospel run
line: Sextuplets falling from {+3}, through {+2}, {+1}, {6}, {5}, {3} and {2}, home to {1}.
about: Gospel singers and organists decorate the end of a phrase with a fast run down the major pentatonic, and soul players carried the habit from church into the studio.
try: Answer with the same run, slowly, and speed it up only as far as every note stays even.
quip: Fast enough to impress, short enough not to annoy the choir.

## sl-curl · The slipped third
line: {b3} slipped up to {3}, then {1}, down to {-6}, back to {1} and a held {3}.
about: Soul players treat the ♭3 as a grace note on the way to the major 3rd: a quick blue inflection that leaves the phrase sounding major.
try: Play the ♭3 as quickly as you can on the way into the 3rd. On a guitar, a hammer-on does it in one stroke.

## sl-ask · The rising question
line: Over the {chord}: {1}, {2}, {3}, up to a held {5}.
about: A rising line that stops on the 5th sounds like a question in nearly any style, for the same reason a spoken question rises at the end: pitch going up sounds unfinished.
try: Answer with a falling line that ends on the root.

## sl-amen · The landing
line: Down the major pentatonic: {6}, {5}, {3}, {2}, onto {1}.
about: Falling through the major pentatonic to the root is a standard soul and gospel ending. Every step is small and every note sits easily on the tonic chord, so the landing sounds settled long before it arrives.
try: Answer with the same shape from a different starting note, the 3rd or the 5th.

## sl-fall · The gospel fall
line: {6}, {5}, {3}, then {b3} slipping to {2}, and home to {1}.
about: Passing through the ♭3 on the way from the 3rd to the 2nd fills the gap with a half step, the chromatic move that gives gospel lines their slide.
try: Play 3rd, ♭3, 2nd as a smooth descent with every note the same length, then add the root as a longer note.

## sl-crush · The crushed third
line: {5}, then {b3} crushed into {3}, {1}, down to {-6}, and home to {1}.
about: A keyboard cannot bend a note, so blues and soul pianists play the ♭3 and the 3rd almost together: a crushed grace note. Guitarists answer with a quick hammer-on that does the same job.
try: Hammer from the ♭3 to the 3rd so fast that the ♭3 barely registers. It is a smudge, not a note.

## sl-nine · Up to the ninth
line: Over the {chord}: {1}, {3}, {5}, {6}, up to a held {+2}.
about: Stopping on the 9th sounds rich rather than tense, because the 9th sits comfortably on top of most chords. In soul and R&B it is a favourite place to leave a phrase open.
try: Answer from the 9th, stepping down through the root.

## lt-bossa · The bossa line
line: Over the {chord}: {5}, {6}, up to {+2}, the ninth, then {+1}, {7} and {5}.
about: Bossa nova melodies are full of 9ths, 6ths and major 7ths sitting on long notes, colours from the jazz-inflected harmony of Rio de Janeiro in the late 1950s.
try: Answer with a phrase that ends on the 9th or the 6th instead of the root.

## lt-minor · The minor bossa line
line: Over the {chord}: {5}, up to {+2}, {+1}, then {b7}, {5} and {4}.
about: Minor bossa and bolero melodies lean on the 9th and the 11th over minor chords, which sound soft rather than tense.
try: Hold the 9th of a minor chord for a whole beat and step down from it.

## lt-long · Three-three-two
line: Over the {chord}: {3}, {2}, {1}, in the three-three-two rhythm.
about: Two dotted quarters and a quarter divide a bar of eight eighth notes into 3 + 3 + 2. That rhythm, the tresillo, runs through Cuban music, Brazilian music and a good share of pop, and it makes three notes sound like a pattern.
try: Clap 3 + 3 + 2 (count “1-2-3, 1-2-3, 1-2”), then answer with any three notes in that rhythm.
quip: It has travelled from West Africa to Havana to New Orleans to the pop charts, which is further than most rhythms get.

## lt-dom · The thirteenth
line: Over the {chord}: {3}, {5}, then {6}, {b7}, back to {6}, {5} and {3}.
about: The 6th over a dominant chord is its 13th, a bright colour that Latin and jazz arrangers stack on top of dominant chords. Moving between the 13th and the ♭7 is a common inner-voice movement.
try: Over a dominant chord, play the ♭7 and the 13th (the 6th) one after the other, then build your answer around them.

## lt-ninth · The question on the seventh
line: Over the {chord}: {3}, {5}, up to {+2}, and down to a held {7}.
about: The major 7th is a soft dissonance a half step under the root, and ending on it leaves a phrase floating. Bossa melodies stop there more often than most styles do.
try: Answer by resolving the major 7th up a half step to the root, or leave it hanging and start your reply on the 9th.

## lt-nbr · The neighbour note
line: Over the {chord}: {5}, a chromatic {#4} under it, back to {5}, up to {6}, {5}, and down to {3}.
about: A neighbour note steps away from a note and straight back. Chromatic lower neighbours are everywhere in Latin and jazz melody, because they decorate a chord tone without leaving it.
try: Pick a chord tone and play the note a half step below it and back, as quickly as an ornament.

## lt-13 · Thirteen, flat thirteen, five
line: Over the {chord}: {6}, then {b6}, then {5} and {3}, sliding chromatically down the top of the chord.
about: The 13th, ♭13 and 5th fall by half steps, a line that runs inside a dominant chord before it resolves. Brazilian and jazz writers like it because the ♭13 adds tension without leaving the chord.
try: Play the three notes slowly over a dominant chord, 6th, ♭6, 5th, then use them to end your answer.

## lt-montuno · The montuno
line: Over the {chord}: {5}, {+1}, {3}, {+1}, {5}, {+1}, {3}, {5}, a broken chord around the high root.
about: A montuno is the repeating piano figure of son and salsa: chord tones broken up and syncopated so they lock with the clave. On guitar it works as a rhythm part as well as a fill.
try: Play a montuno-style pattern on two strings, alternating the root on the higher string with other chord tones below it.

## lt-bolero · The bolero fall
line: A triplet falling from {+3} to {+1}, then a long {7} over the {chord}, and {5}.
about: Boleros are slow romantic songs, and their melodies often land on the major 7th of a chord and stay there. The triplet before it is a singer’s ornament.
try: Hold the major 7th for two beats and answer with a phrase that resolves it to the root.

## pp-hook · The hook
line: {5}, {5}, {6}, {5}, then {3} and {2}, stopping short of home.
about: Pop hooks repeat notes and stay in a small range, so they can be sung back after one hearing. Stopping on the 2nd leaves the hook unresolved, which is why a second line follows.
try: Answer with the same rhythm and end on the root. Pop call and response is usually that simple.
quip: Most of pop music is this, with production.

## pp-step · Step by step
line: Over the {chord}: {1}, {2}, {3}, back to {2}, and {1}.
about: A melody that moves by step is the easiest kind to sing, and pop writers rely on it for verses. Coming back to where it started makes it a complete little shape.
try: Answer by stepping the other way, down from the root and back up.

## pp-call · The call
line: {5}, down to {3}, back to {5}, up to {6}, and back to {5}.
about: Circling one note, here the 5th, makes it the centre of the phrase, so the listener has an anchor even when the notes around it change.
try: Answer by circling a different note, the root or the 3rd.

## pp-push · The push
line: Over the {chord}: {3}, {3}, then {5} on the off-beat, {3}, {2} and {1}.
about: Placing a note just before the beat, an anticipation, makes a pop line lean forward. It is a common rhythmic move in pop vocals.
try: Answer with a phrase that starts on the “and” of a beat instead of on the beat.

## pp-lift · The lift
line: Up the major pentatonic, {1}, {2}, {3}, {5}, to a held {6}.
about: A rising pentatonic line that stops on the 6th has a lift to it, open but not tense: the sound of a chorus on its way.
try: Answer by coming down from the 6th through the 5th to the 3rd.

## pp-leap · The octave leap
line: Over the {chord}: {1}, a leap up an octave to {+1}, then {7} and a long {5}.
about: An octave leap followed by a step back down is one of the most recognisable melodic shapes in song: “Somewhere Over the Rainbow” opens with it. The leap draws attention, and the step back settles it.
try: Answer with a leap of your own, a fifth or an octave, and step back down after it.

## pp-stutter · The stutter
line: {5}, {5}, {5}, then {3}, {2} and home to {1}.
about: Repeating one note three times is a staple of pop hooks. Nothing changes until the line falls, so the fall is the event.
try: Answer with a repeated note of your own, and change only the last two.
quip: Three identical notes: the pop songwriter’s idea of suspense.

## pp-sus · The suspension
line: Over the {chord}: {4} leaning on {3}, then {2} and {1}.
about: A suspension holds the 4th where the chord’s 3rd should be, then lets it fall a step. It is as old as Renaissance counterpoint and still a ballad staple.
try: Play the 4th over a major chord, hold it, and let it fall to the 3rd. Then answer with the same move over the next chord.
quip: Five hundred years of composers resolving the same note down by the same step. It still works.

## pp-yearn · Up to the ninth
line: {3}, {5}, {6}, {+1}, up to a held {+2}.
about: A line that climbs past the root and stops on the 9th sounds open and hopeful, a common way to end the first half of a pop chorus.
try: Answer by stepping down from the 9th to the root and stopping there.

## fo-tune · The tune
line: Up and back: {1}, {2}, {3}, {5}, {3}, {2}, {1}.
about: A lot of folk melody is pentatonic or close to it, and this up-and-back shape turns up in fiddle tunes and children’s songs alike.
try: Answer with the same notes in a different order, keeping the rhythm.

## fo-roll · The roll
line: {5}, {6}, {5}, then {3}; {2}, {1}, {2}, then {3}, in triplets.
about: In Irish music a roll ornaments a single note with the notes around it. The triplets here are a simplified version, note, upper neighbour, note, which is how a guitar or a mandolin often plays it.
try: Answer with a turn of your own: a note, the note above, the note again, on a triplet.

## fo-climb · The climb
line: {3}, {4}, {5}, {6}, then back to {5} and {3}.
about: A stepwise climb to a high point and back is the basic shape of a folk phrase, and in a song the high point is usually where the words matter most.
try: Answer with the climb turned over, falling from a high point and coming back.

## fo-arp · The broken chord
line: The {chord} broken up: {1}, {3}, {5}, {+1}, then {5} and {3}.
about: Folk guitar melody often comes straight out of the chord shape under the fretting hand, picked one string at a time.
try: Hold the chord shape and answer by picking its notes in a new order.

## fo-arpm · The minor broken chord
line: The {chord} broken up: {1}, {b3}, {5}, {+1}, back to {5} and {b3}.
about: The same idea in minor: a melody picked out of the chord shape you are already holding.
try: Answer by picking the chord tones of the next chord in the same order.

## fo-drone · The drone
line: Back to {1} between every note: {3}, {4}, {5}, with the tonic in between.
about: Alternating a melody with a repeated drone note is how fiddlers play against an open string, and how pipers spend their entire careers. It keeps the key audible under any melody.
try: In D, G or A, let the open string of the tonic ring between your melody notes.
quip: The bagpipe has done this for centuries, which is one more reason the guitar does it in moderation.

## fo-walk · The walk-up
line: Four steps up in quarter notes: {5}, {6}, {7}, landing on {+1}.
about: A walk-up from the 5th to the tonic is a folk and country way to mark the end of a line, the same move a bass player makes into the next chorus.
try: Answer with the walk-down: from the root, four steps down in quarter notes.

## cl-turn · The turn
line: Around the tonic: {3}, {2}, {1}, {-7}, {1}, then up the scale to {5}.
about: A turn circles a note from above and below before moving on, an ornament composers from Bach to Chopin wrote into their melodies. This one circles the tonic and sets off up the scale to the 5th, so the phrase ends as a question.
try: Answer by coming back down the scale from the 5th to the tonic.
quip: Composers wrote this ornament as a small sideways S, which is about as much notation as a turn ever gets.

## cl-arp · The arpeggio
line: Up the {chord} and down: {1}, {3}, {5}, {+1}, back down, and up again to {5}.
about: Broken chords are the backbone of classical keyboard and guitar writing, from Bach’s preludes to Romantic accompaniments. Played evenly, they make harmony move like melody.
try: Answer with the arpeggio of the next chord in the same rhythm.

## cl-arpm · The minor arpeggio
line: Up the {chord} and down: {1}, {b3}, {5}, {+1}, back down, and up again to {5}.
about: The minor arpeggio played evenly in sixteenths is the sound of a great deal of Baroque writing for keyboard and lute.
try: Play the arpeggio with alternating fingers, i and m, and keep every note the same volume.

## cl-cad · Five to one
line: Down the scale: {5}, {4}, {3}, {2}, {1}.
about: A line falling by step from the 5th to the tonic is the most basic cadence melody there is. The theorist Heinrich Schenker argued that most tonal pieces are, underneath, an elaboration of a line like this.
try: Answer with the line turned over, rising from the tonic to the 5th.
quip: Schenker spent decades on this idea. It is five notes long.

## cl-sigh · The sigh
line: {6} held, then {5}, {4}, {3}, in falling steps.
about: Falling pairs of notes with the first one stressed are sighs, a Baroque figure for grief or longing. Play both notes of a pair evenly and it is only a scale going down.
try: Answer with falling pairs of notes, leaning on the first of each pair and letting the second be quieter.

## cl-alberti · The Alberti figure
line: The {chord} as low, high, middle, high: {1}, {5}, {3}, {5}, twice, back to {1}.
about: Domenico Alberti used this pattern so often that it carries his name, and Mozart opened the left hand of his C major Sonata, K. 545, with it. It turns a still chord into steady motion.
try: Pick the pattern on three strings with a fixed finger for each string, then answer with the same pattern on the next chord.
quip: Alberti wrote whole sonatas and is remembered for the left hand.

## cl-trill · The cadential trill
line: A trill between {3} and {2} over the {from}, a turn through {1} and {-7}, and home to {1} as the {chord} arrives.
about: Baroque and Classical players were expected to trill on the 2nd degree at a cadence, starting from the note above, and to finish with a little turn into the tonic. It decorates the moment the music comes home.
try: Alternate the 2nd and 3rd as evenly as you can, then turn through the root and the note below before you land.
quip: For about two hundred years, a cadence without a trill was considered underdressed.

## cl-tirata · The tirata
line: A rushing scale up an octave from {1}, overshooting to {+3}.
about: A tirata is a rapid scale run, a Baroque flourish used to sweep up to a high note. Every note is a step, so it sounds fast even at a moderate tempo.
try: Answer with a slower scale coming back down, one note per beat, so the two make a contrast.

## am-wide · Wide fifths
line: Over the {chord}: {5}, then {+2} a fifth above it, then {+5}, an octave above where it started.
about: Wide intervals and long notes make a melody sound spacious, which is most of what ambient music needs from one. Fifths add no tension at all, so they can stack without clashing.
try: Answer with one long note and let it ring for the whole turn.
quip: Three notes in two bars. In ambient music, that counts as busy.

## am-float · The float
line: Over the {chord}: {+2}, down to {5}, {7}, and back up to {+2}.
about: The 9th and the major 7th are soft dissonances over a major chord, and ambient players hold them until they stop sounding like dissonances at all.
try: Answer with the same notes in a new order, each held at least two beats.
quip: Hold a dissonance long enough and it stops being one. Ambient music runs on this, and on patience.

## am-fall · The slow fall
line: Over the {chord}: {+2} falling to {+1}, then {5}, and back up to {+2}.
about: A 9th that falls to the root and then comes back is a resolution undone, which keeps the music suspended.
try: Answer with one note from the chord and add delay or reverb if you have it.

## am-fifths · Stacked fifths
line: Over the {chord}: {1}, {5}, then {+2}, three notes a fifth apart.
about: Stacked fifths make a chord-like sound with no third, so it is neither major nor minor. Ambient and film composers use it for open, unresolved space.
try: Play the root, the 5th and the 9th and let all three ring together.

## am-low · The descent
line: Over the {chord}: {+5}, {+2}, {5}, falling by fifths.
about: Falling by fifths keeps every note consonant with the one before, so the line settles without ever resolving.
try: Answer from where it ended, low, with a single held note.

## am-lyd · The raised fourth
line: Over the {chord}: {+2}, the raised fourth {#4}, and up a half step to {5}.
about: The raised 4th is the sound of the Lydian mode: a major scale with one note brightened. Film composers reach for it when they want wonder without sentiment.
try: Over a major chord, play the ♯4 and hold it before stepping up to the 5th.

## am-eleven · Stacked fourths
line: Over the {chord}: {1}, {4}, {b7}, {+b3}, each a fourth above the last.
about: Chords built in fourths instead of thirds were part of the modal jazz sound of the late 1950s and the 1960s, and they still sound open and modern over a minor chord.
try: Play the root on one string and a fourth above it on each of the next three strings. On a guitar, most of those fourths are at the same fret.

## am-tenth · The tenth
line: Over the {chord}: {1}, up a tenth to {+3}, then {+2} and down to {5}.
about: A tenth is a third plus an octave. Spreading a chord’s notes that wide makes it sound open, the way pianists voice chords in film and ambient music.
try: Answer with a wide leap of your own and let each note ring into the next.

# Not licks: what the partner did with an idea

## dev:aab · AAB
about: A blues verse is AAB: a line, the same line again over the IV chord, then a different line that answers both. The repeat is the form, not a shortage of ideas.
try: When the third line comes round, answer the first two: same rhythm, a new ending on the root.

## dev:echo · Your rhythm back
about: Taking your rhythm and changing the notes is the most direct reply in call and answer: your own idea comes back in a new shape.
try: Next turn, play a rhythm you could clap. The clearer the rhythm, the more of it comes back.
quip: It is copying you. In music, that counts as a compliment.

## dev:continue · Your last note, continued
about: Starting where you stopped turns two phrases into one longer line, the way trading musicians pass a phrase along rather than ending it.
try: Stop your next phrase somewhere unexpected, on the 4th or the 6th, and listen to where it goes from there.

## dev:sequenceUser · Your idea, moved
about: Moving your idea up or down and playing it again is a sequence. It shows the idea has a shape of its own, separate from its notes.
try: Play a three- or four-note idea and then move it yourself, up a step, before it does.

## dev:mirror · Your shape, upside down
about: Turning a phrase upside down, so every rise becomes a fall, is inversion. Bach used it in fugues; here it is your last phrase.
try: Play a phrase that climbs, so the inversion falls. Big, clear shapes invert best.
quip: Bach did this to fugue subjects. It is doing it to whatever you just played.

## dev:contrast · The opposite of yours
about: Answering a busy phrase with a sparse one, or the reverse, is contrast. It gives the exchange a shape larger than either phrase.
try: Try the opposite of whatever you played last: if you filled the turn, leave most of it empty.

## dev:repeatOwn · The same idea again
about: Saying the same thing twice over a new chord is how a motif becomes a motif: the second time, the ear starts to recognise it. The notes are refitted to the chord, so the shape stays and the harmony moves.
try: Answer with your own version of its idea, so the motif has three owners.

## dev:sequenceOwn · Its idea, moved
about: An idea moved up or down and played again is a sequence. Solos built from sequences sound planned even when they are improvised, because the ear hears the plan.
try: Continue the sequence: move its idea one more step in the same direction.
quip: A sequence: the musical equivalent of repeating a sentence in a slightly higher voice.

## dev:fragmentOwn · A new ending
about: Keeping the start of an idea and giving it a new ending is fragmentation, one of the basic ways composers develop a motif. The beginning is familiar, so the new ending stands out.
try: Answer with the same beginning and a third ending of your own.

## dev:displaceOwn · The same idea, shifted
about: Moving an idea a beat or half a beat later changes which notes land on the beat, so the same notes lean a different way. Rhythmic displacement is a favourite device in jazz and in progressive rock.
try: Play its idea back starting half a beat earlier than it did.

## dev:sideslip · Outside and back
about: Side-slipping moves a phrase a half step outside the key and back again. The return is the point: after the outside notes, the inside ones sound like home.
try: Answer inside the key, plainly. After a sideslip, the simplest notes sound the best they ever will.
quip: Wrong on purpose for exactly one beat. Jazz has several names for this, all of them more flattering.

## dev:recall · Its first idea, back
about: Bringing back an idea from earlier in a solo ties the solo together, the way a chorus comes back in a song.
try: Remember your own first phrase and bring it back too, changed only a little.

## tihai · Tihai
about: A tihai comes from Indian classical music: a phrase played three times, spaced so that the last note of the third lands exactly on the first beat of the cycle, with everyone arriving together.
try: Count the gap between the three repeats. It is the same each time, which is how the last note finds the one.
quip: Three times, so that nobody can say they missed it.

# Notes on other instruments

## note:keys-bend · On keys
about: On keys the bends come out as crushed grace notes, a half step or a step below the note: the pianist’s way of getting close to what a guitarist does with a string.

## note:bowed-bend · On strings
about: On strings the bends become slides into the note, the way a violinist would play them.

## note:nylon-bend · On nylon strings
about: Nylon strings barely bend, so on the nylon guitar the bends come out as crushed grace notes, the way classical and bossa players get the same lift.

## mt-locrian · Up to the tritone
line: {1}, {b2}, {b3}, {4}, up to {b5}, and the same way back down to {1}.
about: Five notes of the Locrian mode, the only mode with a flat fifth. The line climbs by half step and whole step to the tritone, the note exactly halfway round the octave, and turns back without ever reaching a stable fifth.
try: Play it on one string from an open root: frets 0, 1, 3, 5, 6 and back. Answer by stopping on the top note and letting it hang.

## mt-phrygdom · The Phrygian dominant turn
line: {1}, {b2}, a leap to {3}, then {4} and {5}, and back through {3} and {b2} to {1}.
about: Over the V chord of a minor key, the harmonic minor scale starts from the chord’s own root and becomes the Phrygian dominant: a major third with a ♭2 beneath it. The step and a half between them is the sound neoclassical metal is known for.
try: Find the V chord’s root, then frets 0, 1, 4, 5 and 7 above it on one string. Use it only when the chord is the V, and come home when the chord does.

## mt-trem · The tremolo line
line: {5} four times, {b6} four times, {5} four times, then {b3} four times.
about: Tremolo picking turns a slow melody into a continuous surface. The tune here has only three different notes, a beat each, and the right hand fills every one of them with four even strokes.
try: Pick strict down-up sixteenths and lean on the first stroke of each beat. Answer with a three-note tune of your own, four strokes a note.

## mt-anthem · The anthem
line: {+1}, down to {b7}, back to {+1}, up through {+2} to {+b3}, and home by {+2} to {+1}.
about: Classic metal melodies are often plain natural minor in even eighth notes, moving by step around the tonic like a folk tune. They are written to be sung by a crowd and doubled a third higher by a second guitar.
try: Play it, then play it again starting two scale notes higher and listen for the harmony. Answer with a stepwise line that ends on the tonic.

## mt-chrom · The chromatic fall
line: From {+1} down every fret: {7}, {b7}, {6}, {b6}, {5}, {b5}, {4}, to rest on {b3}.
about: A run that takes every half step ignores the scale completely, so it belongs to no key until it stops. What makes it work is the landing: here the ♭3, a note of the tonic chord.
try: One finger per fret, pulling off as you go. Choose your landing note before you start, and make sure it is in the chord.

## mt-add9 · The wide arpeggio
line: {1} and {5}, then {+2} and {+b3} above, back through {+2} and {5} to {1}.
about: A minor arpeggio with the ninth added and the notes spread wide: root, fifth, then the 2nd and ♭3 an octave up, a half step apart. Progressive metal uses shapes like this for clean passages, where the two close notes ring against each other.
try: Let every note ring into the next. Answer with the same shape from a different chord’s root.

## mt-fives · Fives across the beat
line: {1}, {b3}, {4}, {5}, {b7}, three times round, finishing on {+1}.
about: The minor pentatonic has five notes, and sixteenth notes come in fours. Run the scale straight up in sixteenths and its starting note lands on a different part of the beat each time round, which is a small polymetre of five against four.
try: Tap your foot on the beat and notice where each return to the tonic falls. Answer with a four-note pattern so the two of you disagree about the grouping.

