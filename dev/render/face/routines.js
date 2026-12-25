// The six practice routines that lessons offer, from the app (readtools.js, RT_FALLBACK), with each cue in this page’s own words. A step opens its place through addresses.js. {KEY} is the key you are in.
export const ROUTINES = {
 "interleaved-20": {
  "title": "Four short blocks, mixed",
  "minutes": 20,
  "why": "Switch tasks every four to six minutes instead of grinding one scale for half an hour. Mixed recall feels harder today and is still there tomorrow.",
  "steps": [
   {
    "min": 4,
    "title": "Every copy of one note",
    "cue": "Press one note and its twins ring on the other strings. Look away, play every copy, then look back.",
    "href": "#/fretboard/shapes?matches=1"
   },
   {
    "min": 5,
    "title": "Triads in one position",
    "cue": "Say how many fingers move to the next chord before you read the line above the neck.",
    "href": "#/fretboard/chords?cv=voices"
   },
   {
    "min": 5,
    "title": "Backbeat pocket",
    "cue": "Hear the click as the snare, on 2 and 4. Beat 1 is yours to place.",
    "href": "#/pulse?bpm=72&meter=4/4"
   },
   {
    "min": 6,
    "title": "Land the note that moves",
    "cue": "Hold what stays and play only the note that moves, right on the change.",
    "href": "#/fretboard/common"
   }
  ]
 },
 "fretscience-4drills": {
  "title": "Four ways to know the neck",
  "minutes": 16,
  "why": "Four short passes anchor the neck on roots, triads, single strings and octaves, so no box has to be memorized whole.",
  "steps": [
   {
    "min": 4,
    "title": "Drill 1 · Roots and their shapes",
    "cue": "Only the home notes show. At each one, name the block or stack that hangs from it, then play it.",
    "href": "#/fretboard/shapes?layer=root"
   },
   {
    "min": 4,
    "title": "Drill 2 · Triads in one position",
    "cue": "Stay inside five frets. Predict which note holds still, then look.",
    "href": "#/fretboard/chords?cv=voices"
   },
   {
    "min": 4,
    "title": "Drill 3 · One string, end to end",
    "cue": "Play the scale along one string, calling each whole step and half step as you cross it.",
    "href": "#/fretboard/shapes?route=string"
   },
   {
    "min": 4,
    "title": "Drill 4 · Octave jumps",
    "cue": "Jump from a home note to its octave without looking, then look.",
    "href": "#/fretboard/shapes?layer=root"
   }
  ]
 },
 "cappelletto-12day": {
  "title": "A key a day, round the circle",
  "minutes": 15,
  "why": "Advance one key clockwise around the circle of fifths each day. Twelve days covers every key without getting stuck in A minor forever.",
  "steps": [
   {
    "min": 3,
    "title": "Anchor today’s key",
    "cue": "On the Circle, find its relative minor and the IV and V either side before you touch a scale.",
    "href": "#/fretboard/keys?key={KEY}"
   },
   {
    "min": 4,
    "title": "Map Rectangle, Stack and seam",
    "cue": "Trace the home box and its neighbor, and watch where both lean at string 2.",
    "href": "#/fretboard/boxes?key={KEY}"
   },
   {
    "min": 4,
    "title": "Rebuild the shape from its roots",
    "cue": "Look once, then show only the home notes, and play the whole box around them.",
    "href": "#/fretboard/shapes?layer=root&key={KEY}"
   },
   {
    "min": 4,
    "title": "Outline the chords inside it",
    "cue": "Press I, IV and V under the neck in turn, and play each chord’s three notes without leaving the box.",
    "href": "#/fretboard/shapes?box=0&key={KEY}"
   }
  ]
 },
 "aug-ear-modes": {
  "title": "Hear a mode, then say it",
  "minutes": 15,
  "why": "Think, hear and say every mode over one fixed home note, instead of counting relative starting frets. One moved note turns the whole mood.",
  "steps": [
   {
    "min": 4,
    "title": "Find home: 1, 5, 8",
    "cue": "Hear the mode once, stop, and play 1, 5 and 8 on one string before you look at the neck.",
    "href": "#/fretboard/modes"
   },
   {
    "min": 4,
    "title": "One note brighter, one darker",
    "cue": "Keep the same home. Go one mode darker, name the note that moved, and play it against 1.",
    "href": "#/fretboard/modes"
   },
   {
    "min": 3,
    "title": "Major or minor, by the third",
    "cue": "Eyes shut, hear both chords. Say which note fell before you look.",
    "href": "#/practice/compare?root=C&from=maj&to=min"
   },
   {
    "min": 4,
    "title": "Say it on the neck",
    "cue": "Set Labels to degrees. Find the mode’s own note in three places, and play 1 after each.",
    "href": "#/fretboard/shapes"
   }
  ]
 },
 "triad-changes-15": {
  "title": "Changes on three strings",
  "minutes": 15,
  "why": "Move between chords by one or two frets on three adjacent strings, then keep the changes going with the neck out of sight.",
  "steps": [
   {
    "min": 4,
    "title": "Seven chords, one position",
    "cue": "Walk through the chords of the key. Before each change, say how many notes move.",
    "href": "#/fretboard/chords?cv=voices&set=GBE&pair=1-2"
   },
   {
    "min": 4,
    "title": "Four chords on a click",
    "cue": "Four beats a chord at 60. Change on beat 1 and never lift a finger that stays.",
    "href": "#/pulse?bpm=60&meter=4/4"
   },
   {
    "min": 3,
    "title": "Major to minor, one finger",
    "cue": "Hear both chords, then find the 3 in your three-string shape and lower it one fret.",
    "href": "#/practice/compare?root=A&from=maj&to=min"
   },
   {
    "min": 4,
    "title": "Neck out of sight",
    "cue": "Set Labels to none. Play each chord of your loop, then press its frets to check.",
    "href": "#/fretboard/chords"
   }
  ]
 },
 "spaced-review-15": {
  "title": "Look back, with less to look at",
  "minutes": 15,
  "why": "Trade visual crutches for real recall. Every pass with the picture hidden moves a concept from slow rule-lookup toward playing by ear.",
  "steps": [
   {
    "min": 4,
    "title": "Oldest lesson first",
    "cue": "Open the lesson you finished longest ago and play its transfer check cold, before you reread a word.",
    "href": "#/library"
   },
   {
    "min": 4,
    "title": "Chords from memory",
    "cue": "Set Labels to none. Play I, IV, V and vi on three strings, pressing each to check.",
    "href": "#/fretboard/chords"
   },
   {
    "min": 3,
    "title": "Shape from its roots",
    "cue": "Only the home notes show. Play the whole box around them, then bring the scale back to check.",
    "href": "#/fretboard/shapes?layer=root"
   },
   {
    "min": 4,
    "title": "Ear only",
    "cue": "Eyes shut, hear both chords and say what moved. Change the home note and go again.",
    "href": "#/practice/compare"
   }
  ]
 }
};
