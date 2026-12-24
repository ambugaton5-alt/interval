// Reading order is the physical string order from the left of the chart.
const instruments={
  uke:{name:'Ukulele',tuning:'High G',goal:'First songs',open:['G','C','E','A'],midi:[67,60,64,69],
    shapes:{Am:'2000',F:'2010',C:'0003',G:'0232'}},
  guitar:{name:'Guitar',tuning:'Standard',goal:'Chord changes',open:['E','A','D','G','B','E'],midi:[40,45,50,55,59,64],
    shapes:{Em:'022000',Am:'x02210',G:'320003',D:'xx0232',C:'x32010'}},
  triad:{name:'Guitar',tuning:'Top three strings',goal:'Major to minor',open:['G','B','E'],midi:[55,59,64],
    shapes:{G:'433',B:'442',C:'553',Cm:'543'}}
};
const exercise=(name,tip,seq,tempo=60,focus=null)=>({name,tip,seq,tempo,focus});
const row=(name,practice,song)=>({name,practice,song});
const sessions={
 uke:[
   row('One finger changes the chord',
    exercise('One finger changes the chord','Hold the G string at fret 2 with your middle finger. Add your index at fret 1 on the E string. Hear E rise to F and take the whole chord with it.','Am F',60,2),
    exercise('A little waltz','Play three gentle downstrokes on Am, then three on F. Make the first stroke a little fuller. Leave your middle finger planted.','Am:3 F:3 Am:3 F:3',72)),
   row('Give the melody a lift',
    exercise('Give the melody a lift','From Am, release the G string and land your ring finger on the A string at fret 3. Let the open middle strings keep ringing.','Am C',62,3),
    exercise('A long way home','Play Am for two beats, F for two, then let C fill the whole next bar. Hum one note over all three chords.','Am:2 F:2 C:4',66)),
   row('Land the G shape',
    exercise('Land the G shape','Play C with your ring finger. For G, build a little triangle on the C, E and A strings. The open G string rings through both chords.','C G',52),
    exercise('The last two beats','Play C once and listen for four beats. Play G on the next downbeat. Spend the last two beats of G getting your ring finger ready to return.','C G',64)),
   row('Play the Riptide loop',
    exercise('From Am to G','Keep time with the strumming hand while the other hand finds the triangle. Try one quiet stroke on each change.','Am G',54),
    exercise('Riptide · Main loop','Count two beats each for Am and G, then four for C. This simplified loop uses open strings. Use capo 1 to match the recording.','Am:2 G:2 C:4',72)),
   row('Review the four shapes',
    exercise('Find your smallest change','Return to Am and F, then try C and G. Notice which change gives your hand a moment to rest.','Am F C G',60),
    exercise('Return to a favourite','Take another pass through the Riptide loop. Or reopen the waltz in session 1 and play it without the guide.','Am:2 G:2 C:4',76))
 ],
 guitar:[
   row('Move the pair together',
    exercise('Move the pair together','Play Em with your middle and ring fingers. Move the pair one string towards the thin E and add your index on the B string at fret 1. Start Am on the A string.','Em Am',54,4),
    exercise('Two chords after dark','On Em, start with the low E. On Am, start with the open A. Touch that first string softly before brushing the rest of the chord.','Em Am Em Am',60)),
   row('Keep two fingers down',
    exercise('Keep two fingers down','From Am to C, leave your index on B and your middle finger on D. Move only your ring finger from G at fret 2 to A at fret 3. Hear the open G return.','Am C',56,3),
    exercise('Two different endings','Play Em before each ending. The first time land on Am. The second time land on C. Keep your strumming hand moving.','Em Am Em C',60)),
   row('From six strings to four',
    exercise('From six strings to four','Put your ring finger on the thin E at fret 3 for G. As you move to D, let that finger find fret 3 on the B string. Begin the next stroke at the open D.','G D',54,5),
    exercise('Leave space for the turn','Try G for two beats and D for two. Hold Am for a whole bar. That long Am gives you time to find G again.','G:2 D:2 Am:4',58)),
   row('Play both endings',
    exercise('Get back to G','D starts on the fourth string. For C start one string lower, on A. For G bring back the low E string too.','D C G',56),
    exercise('Knockin’ on Heaven’s Door','The first two beats on G and the next two on D are the same both times. Listen for where the two phrases part ways.','G:2 D:2 Am:4 G:2 D:2 C:4',64)),
   row('Review the changes',
    exercise('Take the long way round','Move from Em to Am, hold the two common fingers into C, then reach for G. Repeat whichever change interrupts the beat.','Em Am C G',60),
    exercise('A second pass','Play both endings of Knockin’ on Heaven’s Door. Try one pass with the guide, then keep just the click.','G:2 D:2 Am:4 G:2 D:2 C:4',70))
 ]
};
const songStudies={
  creep:{instrument:'triad',session:null,
    listen:exercise('One note turns the chord','Keep C and G ringing on the outside strings. Move the middle note down one fret, from E to E♭. That half step turns C major into C minor.','C Cm',62,1),
    jam:exercise('Hear it in the progression','Play just the three thinnest strings. Listen to the B string rise through D, D♯ and E, then turn back to E♭. D♯ and E♭ share one fret.','G B C Cm',70,1)},
  riptide:{instrument:'uke',session:3,
    listen:exercise('Give C twice the time','Am and G get two beats each. C gets four. Listen to how long the last chord hangs in the air.','Am:2 G:2 C:4',65),
    jam:sessions.uke[3].song},
  heaven:{instrument:'guitar',session:3,
    listen:exercise('Two ways to land','After G and D, the progression can land on Am or C. Keep your first two fingers still and listen to just the G string.','Am C',58,3),
    jam:sessions.guitar[3].song}
};
const phases=['Tune','Review','Play','Song'],minutes=[1,4,5,5];
function revisit(i,n){
 if(n===0)return exercise('Find each string','Use the open notes to check your picking hand. Play once across, then come back the other way. '+(i==='uke'?'The first G sits above the C in pitch.':'Start at the thick E and finish on the thin E.'),'',60);
 const old=sessions[i][n-1];
 return n===4?old.song:old.practice;
}
function getStudy(i,n,p){
 if(p===0)return exercise('Tune by ear','Tap each string and match the pitch on your instrument. '+(i==='uke'?'Begin with the high G nearest your chin.':'Begin with the thick E nearest your chin.'),'');
 if(p===1)return revisit(i,n);
 return sessions[i][n][p===2?'practice':'song'];
}
