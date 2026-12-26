// One decision per direct link, in glossary order. Keep (=), add (+), remove (-),
// or leave the starting point free (0). Each line says why. Tests check this
// against the unmodified terms, including the links outside the nine theory topics.
export const review = {

  // pitch
  "note-name": [
    "0 The seven letters can be learned directly along one string.",
  ],
  "pitch": [
    "0 Two plucks are enough to compare high and low.",
  ],
  "frequency": [
    "+pitch Counting vibrations puts a number on how high the note sounds.",
  ],
  "octave": [
    "=semitone Twelve half steps give the distance to the next octave.",
    "+note-name The letter comes back at the other end of the octave.",
  ],
  "semitone": [
    "+pitch One fret up changes the pitch by a half step.",
  ],
  "whole-tone": [
    "=semitone Two half steps make one whole step.",
  ],
  "sharp": [
    "+note-name The letter tells you which note to start from.",
    "+semitone A sharp raises that note one half step.",
  ],
  "flat": [
    "+note-name The letter tells you which note to start from.",
    "+semitone A flat lowers that note one half step.",
  ],
  "natural": [
    "+sharp A natural restores F after F♯.",
    "+flat A natural restores B after B♭.",
  ],
  "accidental": [
    "-sharp The natural sign already brings in sharps and their cancellation.",
    "-flat The natural sign already brings in flats and their cancellation.",
    "+natural A sign that cancels a sharp or flat counts as an accidental too.",
    "+key-signature The signature tells you which notes would sound without the extra sign.",
  ],
  "enharmonic": [
    "=sharp Raise F one half step to find F♯.",
    "=flat Lower G one half step to reach the very same fret as F♯.",
  ],
  "chromatic": [
    "=semitone A chromatic run takes every half step in turn.",
  ],
  "pitch-class": [
    "-note-name The octave already explains why the same letter comes back.",
    "=octave Leaving out the octave puts every C in one group.",
  ],
  "octave-number": [
    "=octave The number picks out which of the repeated notes you mean.",
  ],
  "unison": [
    "=pitch At a unison both notes sound at exactly the same height.",
  ],
  "register": [
    "+pitch Register describes the stretch of high or low pitches a part uses.",
  ],
  "overtone": [
    "+frequency A string can vibrate at multiples of its lowest frequency.",
  ],
  "timbre": [
    "+pitch Hold the pitch still to compare the colour of two sounds.",
  ],

  // neck
  "fret": [
    "0 Find the metal strip by touch and press just behind it.",
  ],
  "fretboard": [
    "0 The face of the neck can be pointed out directly.",
  ],
  "nut": [
    "0 Follow the strings towards the pegs to find the slotted strip.",
  ],
  "open-string": [
    "0 Pluck a string with the other hand clear of the neck.",
  ],
  "string-numbers": [
    "0 Count the strings from the first one across the neck.",
  ],
  "standard-tuning": [
    "-open-string Tuning already starts with the open strings.",
    "+tuning Standard names one particular set of open pitches.",
    "+note-name Each letter names the open note of one string.",
  ],
  "tuning": [
    "+open-string The sound of each unfretted string is what you set.",
    "+pitch Tightening or loosening a string changes how high it sounds.",
  ],
  "alternate-tuning": [
    "=standard-tuning The standard pitches give the point of comparison.",
  ],
  "drop-d": [
    "=standard-tuning Start with the usual six notes and change the low E alone.",
    "+whole-tone The move from E down to D is one whole step.",
  ],
  "dadgad": [
    "+tuning Here the six letters specify the sounds of the open strings.",
    "+note-name Read D A D G A D as six note names in string order.",
  ],
  "open-tuning": [
    "+tuning The open pitches are chosen together.",
    "+chord The test is whether the open strings sound the intended chord.",
  ],
  "capo": [
    "+nut The clamp moves the point where the strings start vibrating.",
    "+fret The fret chosen sets how far the open notes rise.",
  ],
  "hand-position": [
    "+fret The fret under the first finger gives the position its number.",
  ],
  "open-position": [
    "+open-string Open strings supply some notes in these first shapes.",
    "+hand-position The hand stays near the beginning of the neck.",
  ],
  "fret-marker": [
    "+fret The dots let you find a numbered fret without counting from the nut.",
  ],
  "b-string-shift": [
    "+fret Count the frets to the next open string to compare four with five.",
    "=standard-tuning The gap from G to B is the exception in this tuning.",
    "-perfect-fourth Comparing the frets that match the next open string needs no interval name.",
  ],
  "octave-shape": [
    "+fret The reach of the shape is counted in frets as well as strings.",
    "=octave Find the next note with the same name, twelve half steps away.",
  ],
  "caged": [
    "=open-chord The five letters name the open grips that move up the neck.",
    "=root Locate the root in each grip to play the same chord five ways.",
  ],
  "scale-shape": [
    "=scale The scale supplies the notes for the fingering.",
    "=hand-position One hand position sets the limits of the shape.",
  ],
  "seams": [
    "=scale-shape A seam is the meeting place of two neighbouring shapes.",
  ],
  "three-nps": [
    "=scale-shape This fingering divides a scale shape into threes across the strings.",
  ],
  "intonation": [
    "+tuning Set the open pitch first so you have something to check against.",
    "+octave The check at fret 12 compares the fretted note with the octave above the open string.",
  ],
  "action": [
    "+fret The gap is measured from the top of a fret to the string.",
  ],
  "string-gauge": [
    "0 String thickness is a measurement you can read straight from the packet.",
  ],
  "tuning-peg": [
    "+tuning The peg changes one open note by changing string tension.",
  ],

  // instruments
  "reentrant": [
    "+tuning Compare the open pitches in order to find where the direction reverses.",
  ],
  "high-low-g": [
    "=reentrant High G reverses the usual rise from string to string.",
    "+octave Low G is exactly one octave below high G.",
  ],
  "baritone-ukulele": [
    "+tuning The usual open pitches distinguish it from a smaller ukulele.",
    "+note-name The letters D G B E identify the four pitches by name.",
  ],
  "fdcag": [
    "=open-chord The five letters stand for open ukulele grips.",
    "=root Find the same root in each grip as you move along the neck.",
  ],
  "campanella": [
    "-reentrant High G makes overlapping notes easier, but ordinary tuning works too.",
    "-scale The notes can belong to any melody.",
    "+melody Put successive notes of one line on different strings so they can ring together.",
  ],
  "extended-range": [
    "+register The extra strings reach into a higher or lower part of the range.",
  ],
  "fifth-string": [
    "+fret The short banjo string starts partway up the neck at fret 5.",
  ],
  "roll": [
    "-pinch Plucking two notes together is a separate banjo stroke.",
    "+three-finger-picking A roll orders the strokes of the thumb and two fingers.",
    "+eighth-note Eight even strokes fill a common time bar.",
    "+bar The picking sequence can cross the point where the count starts over.",
  ],
  "pinch": [
    "0 The thumb and middle finger can pluck together from the first try.",
  ],
  "three-finger-picking": [
    "0 The thumb, index and middle finger give the style its name.",
  ],
  "clawhammer": [
    "+fifth-string The thumb catches the short string after the nail strikes down.",
  ],
  "root-fifth": [
    "=root The chord supplies the starting note of the bass pattern.",
    "=perfect-fifth A perfect fifth above the root gives the other note in the usual pattern.",
  ],
  "walking-bass": [
    "=root The next chord’s root gives the line a place to land.",
    "=approach-note The last step into that root connects one chord to the next.",
    "+beat The line walks by giving each beat a note.",
  ],
  "boogie": [
    "+root The bass figure starts on the root of the current chord.",
    "+scale-formula The numbers and the lowered seventh specify the steps above that root.",
    "+beat Each note of this figure takes one beat.",
  ],

  // technique
  "fretting-hand": [
    "0 Sound one string and press it with the other hand to tell the two jobs apart.",
  ],
  "pick": [
    "0 You can see what strikes the string.",
  ],
  "alternate-picking": [
    "=downstroke Down and up are the two strokes that alternate.",
  ],
  "economy-picking": [
    "=alternate-picking The change comes at a string crossing where the pick would usually reverse.",
  ],
  "hybrid-picking": [
    "+pick The pick takes one string while a free finger plucks another.",
  ],
  "downstroke": [
    "0 The direction of the hand names the stroke.",
  ],
  "strumming-pattern": [
    "=downstroke Down and up name the swings that make the pattern.",
    "-eighth-note A strum can run in sixteenths or threes just as well.",
    "+subdivision The hand keeps dividing the beat even when it misses the strings.",
  ],
  "missed-strum": [
    "=strumming-pattern The pattern gives a stroke its place even when the hand passes clear.",
  ],
  "chuck": [
    "=strumming-pattern The click takes the place of a ringing strum in the pattern.",
    "+muting Stopping the strings turns the strum into a click.",
  ],
  "fingerstyle": [
    "0 Put a thumb and a finger on separate strings and pluck.",
  ],
  "travis-picking": [
    "=fingerstyle The thumb and fingers take separate parts.",
    "+beat The thumb marks each beat while the fingers play between.",
  ],
  "free-stroke": [
    "=fingerstyle Both strokes begin with a finger plucking a string.",
  ],
  "hammer-on": [
    "+fret A finger lands behind a higher fret to sound the new note.",
  ],
  "pull-off": [
    "-hammer-on You can flick a held string open without ever hammering on.",
    "+fret Releasing the upper fret leaves a lower fret or the open string sounding.",
  ],
  "slide": [
    "+fret The same finger keeps the string down as it crosses frets.",
  ],
  "legato": [
    "+articulation Listen to the join between the end of one note and the start of the next.",
  ],
  "staccato": [
    "+articulation Cutting each note short leaves a gap before the next attack.",
  ],
  "articulation": [
    "0 Play one note twice and change how it starts or stops.",
  ],
  "bend": [
    "+pitch Pushing the string sideways raises the pitch while the finger stays at one fret.",
  ],
  "vibrato": [
    "-bend A classical player can rock a fingertip along the string without bending it across the neck.",
    "+pitch A small change of pitch repeats while a single note rings.",
  ],
  "muting": [
    "0 Touch a ringing string and it stops.",
  ],
  "palm-muting": [
    "=muting The edge of the hand stops some of the ring.",
  ],
  "ghost-note": [
    "=muting Damping the string leaves the stroke audible with little or no pitch.",
  ],
  "tremolo-picking": [
    "=alternate-picking The pick reverses on the same string to repeat one note evenly.",
  ],
  "barre": [
    "+fret One finger holds several strings at a single fret.",
  ],
  "one-finger-per-fret": [
    "+hand-position The index sets the position and the next three fingers take the next three frets.",
  ],
  "anchor-finger": [
    "+chord-shape Compare the two finger patterns to find a finger that can stay put.",
  ],
  "calluses": [
    "0 The change is in the skin of the fingertips.",
  ],
  "natural-harmonic": [
    "=overtone A light touch lets one of the string’s higher components ring out.",
    "+fret Touch directly over the wire here, unlike an ordinary fretted note.",
  ],
  "dynamics": [
    "0 Strike the same string softly and then firmly.",
  ],
  "downpicking": [
    "=downstroke Each sounded stroke goes down.",
  ],
  "chug": [
    "=palm-muting The palm shortens the low note to a thump.",
  ],
  "gallop": [
    "-palm-muting Let the strings ring and the long, short, short rhythm survives.",
    "+sixteenth-note Two sixteenths take the same time as the opening eighth.",
  ],
  "djent": [
    "-palm-muting The chug already carries the muting technique.",
    "+chug A low, sharply cut chug is the sound the name imitates.",
  ],

  // rhythm
  "beat": [
    "0 Tap a steady pulse before putting a number or a name to it.",
  ],
  "tempo": [
    "=beat The beat is what you count per minute.",
  ],
  "metronome": [
    "=tempo The tempo sets the gap between clicks.",
  ],
  "gap-click": [
    "=metronome The click gives the pulse before falling silent.",
    "=bar Count whole bars to know when the click should return.",
  ],
  "bar": [
    "=beat Count beats until the next 1.",
  ],
  "time-signature": [
    "=bar The upper number counts units in a bar.",
    "-beat Counting bars already uses a beat, and the upper number needn’t count beats.",
    "+note-value The lower number names the written length of one unit.",
  ],
  "metre": [
    "-beat Both the bar and its subdivisions already start with a beat.",
    "=bar Metre groups beats into recurring bars.",
    "+subdivision The way a beat divides distinguishes three pairs from two groups of three.",
  ],
  "four-four": [
    "=time-signature Read the upper 4 as four units and the lower 4 as quarter notes.",
  ],
  "three-four": [
    "=time-signature Read three quarter notes to a bar from the two numbers.",
  ],
  "compound-metre": [
    "=metre The groups of three make up the beats of the bar.",
    "-triplet Three eighths fill a normal beat in 6/8, with no triplet sign or change of value.",
  ],
  "odd-metre": [
    "=metre A bar of seven can group its pulses as two, two and three.",
  ],
  "downbeat": [
    "-beat Counting the bar already gives you the beat.",
    "=bar The count starts again on the first beat of the bar.",
  ],
  "offbeat": [
    "-beat Dividing a beat already requires the pulse.",
    "-eighth-note The halfway point depends on the beat unit and needn’t be an eighth away.",
    "+subdivision Divide the beat in two to find the “and”.",
  ],
  "backbeat": [
    "-beat The count is already in 4/4.",
    "=four-four The snare picks out 2 and 4 of the four counts.",
  ],
  "subdivision": [
    "=beat The beat is the span you split into equal parts.",
  ],
  "quarter-note": [
    "=beat In the 4/4 example each quarter lasts from one tap to the next.",
  ],
  "half-note": [
    "=quarter-note Two quarters make a half and four make a whole.",
  ],
  "eighth-note": [
    "=quarter-note Two eighths share the time of a quarter.",
  ],
  "sixteenth-note": [
    "=eighth-note Split each eighth in two to get sixteenths.",
  ],
  "triplet": [
    "=subdivision Three equal strokes fit a span normally divided in two.",
  ],
  "dotted-note": [
    "-quarter-note A quarter is just one of the lengths you can dot.",
    "+note-value The written length tells you how much time the dot adds.",
  ],
  "tie": [
    "=note-value Add the two written lengths and play once.",
    "+pitch Both sides of a tie must carry the same pitch.",
  ],
  "rest": [
    "=beat Count the pulse through the gap.",
    "+note-value A quarter rest lasts as long as a quarter note.",
  ],
  "syncopation": [
    "-offbeat A syncopation can move the weight to a sixteenth as well as an “and”.",
    "+metre The pattern of strong and weak places gives the displaced stroke its force.",
    "+accent Follow the weight of the stroke to hear where it moved.",
  ],
  "anticipation": [
    "-offbeat A change can arrive a sixteenth early as well as an eighth.",
    "+syncopation The early attack takes the weight of the beat it rings across.",
  ],
  "accent": [
    "+dynamics One note stands out by its volume against the notes around it.",
  ],
  "swing": [
    "=eighth-note The pair of eighths still fills the same span when the second stroke comes late.",
    "-triplet Swing ratios vary and a triplet only approximates some of them.",
  ],
  "shuffle": [
    "=swing Each pair has the long then short spacing of swing.",
    "+triplet Leave out the middle stroke of each three to get this shuffle.",
  ],
  "straight-eighths": [
    "=eighth-note The two eighths get exactly the same time.",
  ],
  "groove": [
    "+beat A common pulse gives the players a place to put each stroke against.",
  ],
  "count-in": [
    "=tempo The gaps between counts set the speed before the first note.",
    "+bar Counting a bar tells the players when the next 1 arrives.",
  ],
  "pickup": [
    "=downbeat The opening notes lead into the first full bar’s 1.",
  ],
  "fill": [
    "+groove The regular pattern makes the short departure and return audible.",
  ],
  "half-time": [
    "=backbeat Compare the snare on 2 and 4 with one snare on 3.",
    "+tempo Keep the click speed fixed while the snare spacing changes.",
  ],
  "polyrhythm": [
    "=subdivision Divide one span two ways at the same time.",
  ],
  "polymetre": [
    "=metre The parts group the same pulse into bars of different lengths.",
  ],
  "harmonic-rhythm": [
    "=chord-progression Follow the sequence of chords to locate the changes.",
    "+bar Count changes against the bar to compare their rates.",
  ],
  "tresillo": [
    "=eighth-note Eight equal eighths supply the units for three, three and two.",
  ],
  "skank-beat": [
    "-backbeat The snare here falls between kicks on every beat, so counting 2 and 4 can wait.",
    "+offbeat Put the snare on every “and” between kicks.",
  ],
  "d-beat": [
    "=backbeat The snare keeps 2 and 4.",
    "+offbeat Two kick strokes fall on the “ands” of 2 and 3.",
  ],
  "blast-beat": [
    "+subdivision The alternating kick and snare make a single even division of the pulse.",
  ],
  "double-kick": [
    "0 The name describes two feet playing the kick, whatever rhythm they play.",
  ],
  "breakdown": [
    "=half-time The snare drops to 3 while the click stays put.",
  ],

  // intervals
  "interval": [
    "=semitone Count half steps to measure the distance between two pitches.",
    "+note-name Counting the letters at both ends gives the interval its number.",
  ],
  "interval-quality": [
    "=interval Quality distinguishes different sizes of the same numbered interval.",
  ],
  "third": [
    "=interval Counting three letters including both ends gives a third.",
  ],
  "minor-third": [
    "-semitone Measuring an interval already introduces half steps.",
    "=third A minor third keeps the same letter count as a major third.",
    "+interval-quality Minor names the three half steps of this smaller third.",
  ],
  "major-third": [
    "-semitone Measuring an interval already introduces half steps.",
    "=third A major third still spans three letters.",
    "+interval-quality Major names the four half steps of this larger third.",
  ],
  "perfect-fourth": [
    "-interval Interval quality already covers the numbered distance.",
    "+interval-quality Perfect identifies which size of fourth spans five half steps.",
  ],
  "tritone": [
    "=interval The span measures six half steps however the two notes are spelled.",
  ],
  "fifth": [
    "=interval A fifth spans five letter names counting both ends.",
  ],
  "perfect-fifth": [
    "-interval The fifth already introduces the distance between the notes.",
    "=fifth Count C, D, E, F, G. Five letters give you a fifth.",
    "+interval-quality C to G spans seven half steps. Lower G by one and the fifth is diminished.",
  ],
  "sixth": [
    "-interval Interval quality already starts from the numbered distance.",
    "+interval-quality The same six letters can span a minor or a major sixth.",
  ],
  "seventh": [
    "-interval Interval quality already starts from the numbered distance.",
    "+interval-quality The two common sevenths differ in size by one half step.",
    "+octave Measure down one or two half steps from the octave to find them.",
  ],
  "compound-interval": [
    "=interval Keep counting letter names to name the wider distance.",
    "=octave A compound interval reaches past the first octave.",
  ],
  "interval-inversion": [
    "-interval The quality comparison already involves an interval.",
    "+interval-quality Inversion swaps major with minor and keeps perfect intervals perfect.",
    "=octave Move the lower note up one octave to reverse the pair.",
  ],
  "consonance": [
    "=interval The distance between simultaneous pitches is what you compare.",
  ],
  "melodic-interval": [
    "=interval The distance stays the same when you play the notes one after the other.",
  ],

  // scales
  "scale": [
    "+octave The pattern of steps runs from one home note to its next octave.",
  ],
  "major-scale": [
    "=whole-tone Whole steps supply five of the seven gaps.",
    "-semitone The whole step already introduces the half step it contains.",
    "+scale The order of the steps makes this particular scale major.",
  ],
  "natural-minor": [
    "=major-scale The major scale gives the reference pitches for the three lowered notes.",
    "+scale-degree Count from home to find which notes are 3, 6 and 7.",
  ],
  "harmonic-minor": [
    "=natural-minor Raise the seventh of natural minor and leave the sixth alone.",
  ],
  "melodic-minor": [
    "=natural-minor The ascending form raises both the sixth and seventh of natural minor.",
  ],
  "pentatonic": [
    "=scale Count the distinct notes of a scale to see whether there are five.",
  ],
  "minor-pentatonic": [
    "=pentatonic This is the five-note member of the minor family.",
    "=natural-minor Leave out 2 and ♭6 of natural minor to find its five notes.",
  ],
  "major-pentatonic": [
    "=pentatonic Count five different notes before the pattern starts again.",
    "=major-scale Leave out 4 and 7 of the major scale.",
  ],
  "blues-scale": [
    "=minor-pentatonic Add the lowered fifth between 4 and 5 of minor pentatonic.",
  ],
  "blue-note": [
    "-minor-pentatonic A blue note can occur in a line outside a pentatonic scale.",
    "+minor-third The minor third gives one end of a familiar blues bend.",
    "+major-third The major third gives the other end of that bend.",
  ],
  "whole-tone-scale": [
    "=whole-tone Every step has this same two-fret size.",
    "+scale Six equal steps bring the pattern round to its beginning.",
  ],
  "diminished-scale": [
    "-semitone The whole step already gives the half step for comparison.",
    "=whole-tone The wider step alternates with the half step.",
    "+scale The alternating steps give eight notes before the octave.",
  ],
  "mode": [
    "-major-scale Major is one source of modes, and the same idea works with other scales.",
    "+tonic A different note of the same scale takes the role of home.",
  ],
  "parent-scale": [
    "=mode The parent supplies the notes that a mode hears from another home.",
  ],
  "dorian": [
    "=mode The same notes take D as home in the C major example.",
    "=natural-minor Raise the sixth of natural minor to find Dorian.",
  ],
  "phrygian": [
    "=mode The same notes take E as home in the C major example.",
    "=natural-minor Lower the second of natural minor to find Phrygian.",
  ],
  "lydian": [
    "=mode The same notes take F as home in the C major example.",
    "=major-scale Raise the fourth of major to find Lydian.",
  ],
  "mixolydian": [
    "=mode The same notes take G as home in the C major example.",
    "=major-scale Lower the seventh of major to find Mixolydian.",
  ],
  "locrian": [
    "=mode Hear the seventh note of the parent scale as home.",
    "+major-scale The major scale supplies the seven notes for this rotation.",
  ],
  "phrygian-dominant": [
    "=harmonic-minor Its fifth degree becomes home.",
    "+phrygian Hold the low second of Phrygian and raise its third.",
  ],
  "lydian-dominant": [
    "=melodic-minor Its fourth degree becomes home.",
    "+mixolydian Keep the lowered seventh of Mixolydian and raise its fourth.",
  ],
  "altered-scale": [
    "=melodic-minor The scale draws its notes from melodic minor.",
    "+mode Its home moves to the seventh note of the parent scale.",
    "+altered-chord The altered fifths and ninths explain the scale’s name and its use over a dominant.",
  ],
  "colour-note": [
    "=chord-tone Compare an added note with the notes already in the chord.",
    "+mode A single degree can distinguish one mode from another.",
  ],
  "scale-degree": [
    "=scale Count along a scale from home to give each note its number.",
  ],
  "tonic": [
    "=scale-degree The first degree gives the other notes their point of reference.",
  ],
  "dominant": [
    "-scale-degree The tonic already establishes how to count the degrees.",
    "+tonic Count five from home and listen for the return from V to I.",
    "+chord The name also belongs to the chord built on that fifth degree.",
  ],
  "subdominant": [
    "-scale-degree The tonic already establishes how to count the degrees.",
    "+tonic Count four from home to find the note that gives IV its root.",
    "+chord The subdominant chord is built on that fourth degree.",
  ],
  "leading-tone": [
    "-scale-degree Finding the tonic already involves counting degrees.",
    "-semitone The major scale already gives the last half step.",
    "+tonic The pitch just below home is named for where it leads.",
    "+major-scale The seventh note of major is one half step below home.",
  ],
  "degree-names": [
    "=scale-degree Each traditional name belongs to one numbered place in the scale.",
  ],
  "scale-formula": [
    "=scale-degree The numbers identify notes by their distance in steps from home.",
    "+major-scale The major scale sets the reference for a raised or lowered degree.",
  ],

  // keys
  "key": [
    "-scale The tonic already gives the scale a point of reference.",
    "=tonic A key names the note that acts as home.",
  ],
  "key-signature": [
    "=key The signature gives the usual spelling of the notes in a key.",
    "=sharp A sharp in the signature raises that letter throughout the line.",
    "=flat A flat in the signature lowers that letter throughout the line.",
  ],
  "relative-key": [
    "=key Two keys can share a set of notes while having different homes.",
    "=natural-minor The same notes give natural minor from the sixth step of major.",
  ],
  "parallel-key": [
    "=key Keep the home note of the key as the point of comparison.",
    "+natural-minor Compare major with natural minor on that same note to hear the three changes.",
  ],
  "circle-of-fifths": [
    "=key-signature Adjacent signatures differ by one sharp or flat on each side of C.",
    "=perfect-fifth A fifth gives the distance to the next home clockwise.",
  ],
  "diatonic": [
    "=key The key supplies the set of notes to test against.",
  ],
  "modulation": [
    "=key Hear the music establish one key and then another.",
  ],
  "transposition": [
    "=interval Each note moves by the very same interval.",
    "=key The original key and the new one give the two starting points.",
  ],

  // chords
  "chord": [
    "0 Strum several strings together and listen to the sound they make as one.",
  ],
  "triad": [
    "-chord The root already gives us a chord to build on.",
    "+root Both distances in a triad are measured from its root.",
    "=third The third tells major from minor in a triad.",
    "=fifth The other note above the root is a fifth.",
  ],
  "root": [
    "=chord The root gives a chord its letter name.",
  ],
  "chord-tone": [
    "=chord A note belongs to the chord or falls outside it.",
  ],
  "chord-quality": [
    "-chord The root already connects the letter name to the chord.",
    "+root Keep the root fixed to compare C with Cm.",
    "-third The fifth can change the quality too, as in C and Caug.",
    "+interval The distances above the root tell one quality from another.",
  ],
  "major-chord": [
    "=triad A major chord here has the three parts of a triad.",
    "=major-third The third above the root spans four half steps.",
    "+perfect-fifth C and E fit both C and Caug. The G in C makes a perfect fifth above the root.",
  ],
  "minor-chord": [
    "=triad Start with the root, third and fifth of a triad.",
    "=minor-third The third above the root spans three half steps.",
    "+perfect-fifth The fifth distinguishes this triad from a diminished one.",
  ],
  "diminished-chord": [
    "=triad The chord still has a root, third and fifth.",
    "=minor-third The third sits three half steps above the root.",
    "=tritone The diminished fifth spans a tritone above the root.",
  ],
  "augmented-chord": [
    "=triad The raised note takes the fifth’s place in a triad.",
    "=major-third The root and third are four half steps apart.",
    "+perfect-fifth Raise a perfect fifth by one fret to find the augmented fifth.",
  ],
  "power-chord": [
    "=root Start with the note that names the chord.",
    "=perfect-fifth Put a perfect fifth above the root. Leave out the third and the chord can go either way, major or minor.",
  ],
  "barre-chord": [
    "=barre One finger holds down several strings.",
    "-open-chord A partial barre can hold just two notes of a shape that never used an open string.",
    "+chord-shape The fingers hold a chord shape while one finger takes several strings.",
  ],
  "open-chord": [
    "=chord Listen for the notes of one chord.",
    "=open-string At least one of those notes comes from an unfretted string.",
  ],
  "seventh-chord": [
    "=triad The first three notes form a triad.",
    "=seventh The new note lies a seventh above the root.",
  ],
  "dominant-seventh": [
    "=seventh-chord The fourth note here is the minor seventh.",
    "=major-chord The triad beneath that seventh is major.",
    "-seventh The seventh chord already introduces the interval.",
  ],
  "major-seventh-chord": [
    "=seventh-chord The added seventh is a half step below the octave.",
    "=major-chord The three notes below it make a major triad.",
  ],
  "minor-seventh-chord": [
    "=seventh-chord The added note is a minor seventh above the root.",
    "=minor-chord The triad underneath is minor too.",
  ],
  "half-diminished": [
    "=diminished-chord Keep the diminished triad intact.",
    "=seventh The added interval is a minor seventh.",
  ],
  "diminished-seventh": [
    "=diminished-chord Begin with a diminished triad.",
    "+seventh Lower a minor seventh another half step to find the diminished seventh.",
  ],
  "sus-chord": [
    "=triad The root and fifth stay when the middle note changes.",
    "-third The triad already identifies the third being replaced.",
  ],
  "add9": [
    "=triad The third and fifth stay when the extra note comes in.",
    "-extension The added ninth goes straight onto a triad without a seventh.",
    "+compound-interval A ninth is a second carried up an octave.",
  ],
  "sixth-chord": [
    "=triad The first three notes of C6 still make C major.",
    "=sixth Measure the added sixth from the root.",
  ],
  "extension": [
    "=seventh-chord The extra notes sit above the seventh.",
    "=compound-interval The numbers 9, 11 and 13 count beyond an octave.",
  ],
  "altered-chord": [
    "=dominant-seventh The dominant seventh supplies the chord whose fifth or ninth moves.",
    "+extension The 9 in ♯9 or ♭9 is an extension of the chord.",
  ],
  "slash-chord": [
    "-chord The root already introduces the chord to the left of the slash.",
    "=root The chord keeps its own root when the lowest note changes.",
    "+bass-note The letter after the slash names the lowest note.",
  ],
  "bass-note": [
    "+pitch Listen for which pitch is lowest, wherever it lies on the neck.",
  ],
  "inversion": [
    "=triad The third and fifth can each take a turn at the bottom.",
    "=bass-note The lowest sounding note decides the inversion.",
  ],
  "root-position": [
    "=root Find the note that names the chord.",
    "-inversion Putting the root lowest is the starting point for comparing inversions.",
    "+bass-note In root position the bass note and root coincide.",
  ],
  "voicing": [
    "=chord A voicing is a way of laying out one chord’s notes.",
    "+octave Move one note by an octave and the chord can keep its name.",
  ],
  "chord-shape": [
    "=chord The grip shows the fingers that make the chord.",
  ],
  "close-voicing": [
    "=voicing The spacing of the voices tells close from open.",
  ],
  "drop-2": [
    "=close-voicing Count down from the top of the close voicing before dropping a note.",
    "=seventh-chord The examples spread the four notes of a seventh chord over four strings.",
  ],
  "dyad": [
    "-interval Hearing two notes together comes before measuring the distance between them.",
  ],
  "double-stop": [
    "-interval The name applies whatever the distance between the two notes.",
    "+dyad Sound the pair together, one note on each string.",
  ],
  "shell-voicing": [
    "=seventh-chord Take the fifth out of a seventh chord to leave the shell.",
    "+voicing The shell is a choice about which notes to play and leave out.",
  ],
  "arpeggio": [
    "=chord Pick the notes of one chord in turn.",
  ],

  // harmony
  "chord-progression": [
    "=chord Follow one chord with another.",
  ],
  "roman-numerals": [
    "=scale-degree The numeral tells which step carries the root.",
    "-chord Chord quality already introduces chords and their roots.",
    "+chord-quality Upper and lower case distinguish major from minor.",
  ],
  "nashville": [
    "-roman-numerals The numbers can be read directly from the scale.",
    "+scale-degree The 4 means a chord on step four in whichever key you choose.",
    "+chord-quality The m in 6m says what kind of chord to play.",
  ],
  "chord-function": [
    "=chord The question is what job a chord does.",
    "=key One G chord can be home in G or lead towards home in C.",
  ],
  "cadence": [
    "=chord-progression The order of the last chords matters.",
    "+phrase A cadence marks where a musical sentence ends.",
  ],
  "perfect-cadence": [
    "=cadence Listen at the end of the phrase.",
    "=dominant The dominant chord moves to home.",
  ],
  "plagal-cadence": [
    "=cadence Listen for the closing pair of chords.",
    "=subdominant This ending comes home from IV.",
  ],
  "half-cadence": [
    "=cadence The phrase comes to a stop.",
    "=dominant V is the stopping place.",
  ],
  "deceptive-cadence": [
    "-cadence The perfect cadence already gives us the ending to compare.",
    "-dominant V is already the first chord of the expected V–I.",
    "+perfect-cadence Compare V–vi with the V–I it replaces.",
    "+roman-numerals The lower-case vi names the minor chord on step six.",
  ],
  "resolution": [
    "=consonance Listen for a pair of rubbing notes moving to a more settled interval.",
  ],
  "ii-v-i": [
    "=roman-numerals The numbers place the three chords in a key.",
    "-seventh-chord The same ii–V–I works with plain triads.",
  ],
  "three-chord-trick": [
    "=roman-numerals I, IV and V locate the same three chords in any major key.",
  ],
  "four-chord-loop": [
    "=roman-numerals The numerals keep the chord order and mark vi as minor.",
  ],
  "doo-wop": [
    "=roman-numerals I–vi–IV–V gives the order in any key.",
  ],
  "twelve-bar-blues": [
    "=three-chord-trick The form uses I, IV and V.",
    "-dominant-seventh The twelve bars work with plain triads or power chords too.",
    "+bar Count the bars to know when the harmony changes.",
  ],
  "turnaround": [
    "=chord-progression The last chords lead back to the first.",
  ],
  "vamp": [
    "-chord-progression One chord can make a vamp all by itself.",
    "+chord Hold the chord still and repeat the rhythm.",
  ],
  "secondary-dominant": [
    "-dominant-seventh A major triad alone can act as V of another chord.",
    "=key Identify the home key before pointing to another chord within it.",
    "+dominant Give the target chord its own V.",
  ],
  "tonicisation": [
    "-secondary-dominant A secondary dominant is one way to suggest a temporary home.",
    "+key The original key still holds while a different chord briefly acts as home.",
    "+chord The temporary resting place is a chord within the key.",
  ],
  "borrowed-chord": [
    "=parallel-key Keep the same home note and borrow from the other key.",
    "+chord Identify the chord that came across.",
  ],
  "tritone-substitution": [
    "=dominant-seventh Both chords are dominant sevenths.",
    "=tritone The two roots are a tritone apart.",
  ],
  "backdoor": [
    "=borrowed-chord The first two chords come from the parallel minor.",
    "+roman-numerals The ♭ in ♭VII lowers the root by a half step.",
    "+seventh-chord The iv7 and ♭VII7 each carry a seventh.",
  ],
  "voice-leading": [
    "-chord The voicing already supplies the notes of each chord.",
    "=voicing Each note in the voicing has its own path.",
    "+chord-progression Follow the same voice from chord to chord.",
  ],
  "common-tone": [
    "-chord A chord tone already belongs to a chord.",
    "+chord-tone The same note belongs to both chords.",
  ],
  "guide-tones": [
    "=seventh-chord Pick out the third and seventh of the chord.",
    "-third The triad inside the seventh chord already has a third.",
  ],
  "pedal-point": [
    "-bass-note A high note can stay put over moving chords too.",
    "+chord-progression Hold one pitch while the chords change under or over it.",
  ],
  "drone": [
    "0 Let a string ring underneath whatever else you play.",
  ],
  "ostinato": [
    "0 Play a short pattern again and again without changing it.",
  ],
  "passing-chord": [
    "=chord-progression The passing chord fits between two chords on the way from one to the other.",
  ],
  "line-cliche": [
    "-chord Voice leading already supplies the chord and its separate parts.",
    "+voice-leading Follow the voice moving one fret at a time while the others hold.",
  ],
  "andalusian": [
    "-roman-numerals The descent is given as chord names and ends on the dominant.",
    "+natural-minor The first three roots descend from minor home through ♭7 and ♭6.",
    "+dominant The last chord is the major V.",
  ],
  "lament-bass": [
    "=bass-note Follow the lowest note through the changes.",
    "+natural-minor The line steps down through the notes of a minor scale.",
    "+dominant The bass descends as far as the fifth degree.",
  ],
  "ground": [
    "=bass-note Trace the line at the bottom.",
    "+ostinato The bass repeats while the tune changes.",
    "+chord-progression Here the same chords return with each pass of the bass.",
  ],
  "pachelbel": [
    "=roman-numerals The numerals show where the chords fall in the key.",
    "+ground The repeating bass carries the progression under changing lines.",
  ],
  "circle-progression": [
    "-circle-of-fifths The diatonic chain stays in one key and includes a diminished fifth.",
    "+fifth Count down five letter names each time, including both ends.",
    "+roman-numerals Follow the roots by degree even when the bass takes a different note.",
  ],
  "rhythm-changes": [
    "+roman-numerals The numbers give the four roots of the opening loop in any key.",
    "-ii-v-i You can hear the opening turnaround and the contrasting bridge without isolating ii–V–I.",
    "+turnaround The opening repeats a four-chord turnaround.",
    "+bridge The middle section changes the pattern.",
    "+dominant-seventh A chain of dominant sevenths carries the bridge.",
  ],
  "gospel": [
    "+plagal-cadence The IV–I ending is one of the moves described here.",
    "+passing-chord The walking bass connects chords through others on the way.",
    "+seventh-chord Listen for the added sevenths in these chords.",
  ],

  // melody
  "melody": [
    "0 Hum the part of a tune that you remember.",
  ],
  "phrase": [
    "=melody Listen for where a line of notes pauses to take a breath.",
  ],
  "motif": [
    "-phrase A recognisable rhythm can return on its own before a whole phrase takes shape.",
  ],
  "call-and-response": [
    "=phrase One musical sentence answers another.",
  ],
  "sequence": [
    "=motif Hear which little idea repeats.",
    "+pitch Each return starts higher or lower.",
  ],
  "contour": [
    "=melody Follow the line of the tune.",
    "+pitch Compare each note with the one before it, higher, lower or the same.",
  ],
  "steps-and-leaps": [
    "=melody Compare two successive notes of the line.",
    "+scale A step reaches the next scale note and a leap skips at least one.",
  ],
  "target-note": [
    "=chord-tone The exercise aims the line at a note of the arriving chord.",
  ],
  "passing-tone": [
    "-chord-tone Recognising a non-chord tone already calls for finding the chord tones.",
    "+non-chord-tone The middle note lies outside the sounding chord.",
    "+steps-and-leaps The line steps in and steps out in the same direction.",
  ],
  "non-chord-tone": [
    "=chord-tone Compare the melody note with the notes in the chord.",
  ],
  "neighbour-note": [
    "=chord-tone A chord tone is the point of departure and return.",
    "+steps-and-leaps Move one step away and one step back.",
  ],
  "approach-note": [
    "=target-note Choose the landing note before the note that leads to it.",
    "+semitone A chromatic approach sits one fret from the target.",
  ],
  "enclosure": [
    "=approach-note Approach the same target from both sides.",
  ],
  "lick": [
    "+phrase A lick is a short phrase kept ready to play.",
  ],
  "riff": [
    "+phrase A riff gives a short phrase a job in the song by bringing it back.",
  ],
  "improvisation": [
    "0 Make up a line as you play it.",
  ],
  "hook": [
    "0 A few words or notes can be enough to recognise a song.",
  ],
  "variation": [
    "=motif Keep the original idea in earshot as you change one part.",
  ],
  "chord-melody": [
    "=melody The tune is the top line to keep in view.",
    "=voicing Choose the chord notes that fit beneath it.",
  ],
  "counter-melody": [
    "=melody Two independent tunes run alongside each other.",
  ],
  "harmonising": [
    "=melody The tune gives the second line its shape.",
    "=interval Count the distance between the two voices.",
    "+scale Count the same number of scale steps even when the fret distance changes.",
  ],
  "playing-over-changes": [
    "=chord-progression Follow the order and timing of the chords.",
    "=chord-tone Aim for notes that belong to each chord as it arrives.",
    "+improvisation Choose the line while the chords go by.",
  ],

  // form
  "song-form": [
    "0 Listen for a section to return and you have a way to trace the form.",
  ],
  "verse": [
    "=song-form This section comes back with new words over the same music.",
  ],
  "chorus": [
    "=song-form Locate the returning section, or one full pass through a blues form.",
  ],
  "bridge": [
    "=song-form A contrasting section gets its job from what comes before and returns after it.",
  ],
  "pre-chorus": [
    "=verse The verse marks where the new connecting section starts.",
    "=chorus The chorus is where that section leads.",
  ],
  "intro-outro": [
    "=song-form These sections frame the beginning and end of the song.",
  ],
  "aaba": [
    "=song-form The letters show which sections return and which one contrasts.",
    "+bar Count four groups of eight bars for the 32-bar form.",
  ],
  "aab": [
    "-twelve-bar-blues Hearing a repeated line and its answer needs no blues chord changes.",
    "+song-form The letters track repetition and contrast in the words.",
    "+bar Each line of the example fills four bars.",
  ],
  "arrangement": [
    "0 Follow one instrument at a time to hear who plays what.",
  ],
  "texture": [
    "0 Count the parts you hear at once and listen for how they fit.",
  ],
  "comping": [
    "=accompaniment The player leaves room for the lead part.",
    "+chord Short chords supply the rhythmic backing here.",
  ],
  "accompaniment": [
    "+melody Find the tune to tell which parts support it.",
  ],
  "doubling": [
    "+unison Two players can follow the line at exactly the same pitch.",
    "+octave The bass can follow that same line an octave lower.",
  ],
  "road-map": [
    "0 A jump sign points to another place on the page.",
  ],
  "fermata": [
    "+note-value The sign asks for longer than the duration written underneath it.",
  ],
  "ritardando": [
    "+tempo The beat slows gradually as each gap grows.",
  ],

  // notation
  "tab": [
    "+fret Each number locates a fret or an open string.",
    "+string-numbers Read the lines in string order to put each fret on the right string.",
  ],
  "chord-diagram": [
    "+chord-shape The dots show where to hold the shape.",
    "+fret The crosswise lines locate each finger along the neck.",
  ],
  "chord-symbol": [
    "=chord The symbol names the harmony regardless of the grip.",
  ],
  "chord-chart": [
    "=chord-symbol Each symbol names what to play next.",
    "+bar The bars tell you when to change.",
  ],
  "staff": [
    "+pitch Height on the staff shows how high or low a note sounds.",
  ],
  "treble-clef": [
    "=staff The sign fixes G on the second line.",
    "+note-name Once G is fixed, count the other letters on the lines and spaces.",
  ],
  "bass-clef": [
    "=staff The sign fixes F on the fourth line.",
    "+note-name Once F is fixed, count the other letters on the lines and spaces.",
  ],
  "ledger-line": [
    "=staff The short lines continue the same spacing beyond the five.",
  ],
  "note-value": [
    "0 Compare the written lengths by halving each one in turn.",
  ],
  "beam": [
    "=eighth-note A single beam joins eighths into a group.",
  ],
  "repeat-sign": [
    "+bar The double line marks the boundary of the bars to play again.",
  ],
  "slash-notation": [
    "=chord-chart The chord symbols over the slashes tell you what to play.",
    "+staff The slashes take the place of written notes on the staff.",
  ],

  // ear
  "relative-pitch": [
    "+interval Compare the distance from a reference note to the next sound.",
  ],
  "tonal-gravity": [
    "-scale-degree Finding the tonic already introduces scale degrees.",
    "=tonic Home is the reference for the pull of each note.",
  ],
  "perfect-pitch": [
    "+note-name Naming an isolated pitch needs a name to give it.",
  ],
  "inner-hearing": [
    "0 Think of a sound before you sing or play it.",
  ],
  "transcription": [
    "0 Matching one heard note by trial and error is already a start.",
  ],
  "solfege": [
    "+tonic In movable do the home note tells you where to put do.",
  ],
  "chunking": [
    "0 Two or three actions can become one familiar move.",
  ],
  "retrieval": [
    "0 Put the page away and try to bring something back from memory.",
  ],
  "spaced-practice": [
    "0 The gap between visits is the whole idea.",
  ],
  "interleaving": [
    "0 Switch from one task to another and back.",
  ],
  "mental-rehearsal": [
    "+inner-hearing Run through the sound of the passage silently before playing.",
  ],
}
