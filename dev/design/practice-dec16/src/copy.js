// Every word the prototype says. Controls stay plain. Teaching carries the warmth.
'use strict';
const Copy = {
  steps: [
    {id: 'compare', name: 'Compare', min: 2, line: 'Hear A fall to A♭.'},
    {id: 'repeat', name: 'Repeat', min: 3, line: 'Play A, A♭, G with the band.'},
    {id: 'improvise', name: 'Improvise', min: 3, line: 'Find your own way to G.'},
    {id: 'transfer', name: 'Transfer', min: 2, line: 'Use it in Clear Morning.'}
  ],
  explain: {
    compare: {
      title: 'One note moves',
      body: ['F and Fm share F and C. The only difference is the third, and it drops a single fret: A to A♭.',
        'Play both slowly. Then isolate string 3 and hear that one step on its own. Bring the other strings back and the whole chord seems to change mood, though three of its four strings never moved.'],
      more: ['Your hand can do this with almost nothing. Lay your first finger flat across strings 3, 2 and 1 at fret 1 while you hold F. Your second finger sits on string 3, one fret higher, so it hides the first. Lift the second finger and A♭ is already there, waiting underneath.',
        'In the key of C, F is the IV chord. Fm is borrowed from C minor, where the IV chord is minor. Players write it as a small iv. The name matters less than the job: it adds a step between A and G that the key of C doesn’t have.']
    },
    repeat: {
      title: 'The whole line lives on string 3',
      body: ['Follow string 3 through all four chords. A at fret 2 for Am, the same A for F, fret 1 for Fm, then the open string when C comes round. Three places, one string, and the last one needs no finger at all.',
        'Start with the line alone. Let each note last until the next one arrives. When that feels settled, switch to Grips and listen for the same line inside the chords.'],
      more: ['Try Rest before G. Play A♭, stop the string halfway through the bar, and leave the gap empty. G lands differently when the ear has had to wait for it.',
        'The guide is an electric piano playing your line an octave higher. Turn it off whenever you like. If you lose the place, count the chord names: A belongs to F, A♭ belongs to Fm.']
    },
    improvise: {
      title: 'Keep the landing, change the road',
      body: ['The keys play for four bars, then leave the next four to you. G on the downbeat of C is the only fixed point. Arrive early, late, from below, or after a silence.',
        'You don’t need many notes. One A, one A♭ and one G at unexpected moments is already a phrase.'],
      more: ['Over Fm, every A in the scale turns into A♭. The neck redraws itself for that bar. Play an A there anyway, once, so you know what the clash sounds like. It’s useful to recognise, and it lasts one bar.',
        'C belongs to all four chords. If you get lost, go there (string 2, fret 1) and wait. The band changes the colour of your note underneath you while you decide what to do.',
        'A whole reply left empty is a reply. Listen to what the next call sounds like after it.']
    },
    transfer: {
      title: 'A different song, the same three notes',
      body: ['Clear Morning runs C, G, Am, F. Swap its last chord for Fm and your line appears: A over Am, A♭ over Fm, G when C returns.',
        'Set Last bar to Both and the endings take turns. F walks home with its shoulders down. Fm leans on the door first. Keep whichever one the tune wants.'],
      more: ['One detail in the band had to change with the chord. In the original, the piano holds E from Am into F, which is lovely. Against Fm that E rubs on F and steals attention from A♭, so in this version the piano lets go just before the bar line and moves up to F.',
        'Try it in another key. In G the chords are C, Cm, G and the line is E, E♭, D. Same shape of sound, new address.']
    }
  },
  hard: {
    title: 'If the grip is hard work',
    body: ['F is a famous hand-cramp, and the line doesn’t depend on it. Play string 3 alone and you are already playing the part that matters.',
      'Three strings is a good middle step: skip string 1 and F needs no barre. If a string sounds dull, roll your first finger slightly onto its bony side and bring your elbow in towards your ribs. If your hand aches, stop and shake it out. The loop will still be here.']
  },
  article: {
    title: 'F minor in C major',
    lead: 'Play F, then Fm, then C. Which note moved?',
    parts: [
      ['p', 'It was the A. It dropped one fret to A♭, and then it kept going and settled on G. Everything else in the hand can stay where it is, which is a lot of feeling for one finger.'],
      ['compare'],
      ['h', 'Why it sounds like that'],
      ['p', 'C major has an A in it and a G in it, and nothing in between. Fm brings the missing step. A, A♭ and G make one line, sliding downhill in the smallest steps a guitar has, and the last one lands on a note of the home chord.'],
      ['p', 'Fm doesn’t belong to C major. It comes from C minor, the darker key next door, and it goes back as soon as C returns. Musicians call this **borrowing**, and the chord a **minor iv**. Nobody minds that it’s out of key, because the line makes sense of it.'],
      ['h', 'Now listen to the note that stays'],
      ['p', 'Play the three chords again and follow C this time (string 2, fret 1). It rings through all of them. One voice goes for a walk while the other stays home.'],
      ['p', 'That gives you two ways to play over this change. Follow the falling line and everyone hears the turn. Or sit on C and let the band change the colour underneath you. Give each one a chorus.'],
      ['go'],
      ['h', 'Somewhere else'],
      ['p', 'The same move works in every major key. In G it’s C, Cm, G, and the line is E, E♭, D. Find that E on string 2, fret 5 and walk it down.']
    ]
  },
  about: 'A design prototype. The band plays recorded electric piano, bass and drums. Nothing is listening to you, and your place is kept only in this browser.'
};
if (typeof module !== 'undefined') module.exports = Copy;
