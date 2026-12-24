// Positions and lengths in sixteenths. The four columns are bars.
// s joins to the previous note on one string, ! leans in, - backs
// off, p mutes, f uses the fingers. A numbered bend names a DI take.
// A blank bar can belong to the keyboard or to the rhythm section.
const hook='0A4:4! 4A4:2- 6C5:5! 11A4:1 12G4:6';
const question='2F4:3 5G4:2s 7A4:4! 12A4:2- 14C5:4';
const climb='1A4:2- 3C5:3! 6D5:2s 8E5:5 14D5:3-';
const seven='0E4:2p 3B4:3! 6A4:1 7G4:2s 10F#4:5';
const wide='0B4:3 3D5:5! 8E5:2s 10D5:2 12A4:6!';
export const lines={
  pop:[
    // The title rhythm. A little stutter, an open vowel over the bar,
    // then the same answer tucked against the end of the verse.
    [hook,'3E4:3 6G4:6!','', '2F4:5 10D4:2- 12F4:3s'],
    [question,'3A4:2 5F4:4 10D4:4-','', '6E4:2- 8G4:5! 14E4:2-'],
    [question,'2A4:2 4Bb4:2s 6D5:5! 12C5:6',
      '3A4:2- 5G4:2 7F4:5! 14G4:3','2E4:6 11D4:1- 12E4:2s'],
    ['0D4:2 3F4:3 6G4:7s','0E4:2 3G4:3 6A4:6s 13C5:2-',
      '', '0G4:4 6E4:2- 8G4:5! 14G4:2-'],
    [hook,'3E4:2 5G4:2s 7G4:3 10E4:2- 12D4:3',
      '', '0D4:2 2F4:8s 12G4:2- 14A4:2'],
    [hook,'2G4:2 4C5:2 6D5:2s 8E5:5! 14D5:8',
      '6C5:3- 9A4:2 11C5:3s 14D5:5','4C5:4 8A4:2- 10F4:5!'],
    // Carry the ninth into the minor chord, then bring D down to Db.
    ['3A4:2f 5G4:5sf 12D4:2f','0F4:7f','',
      '0Db4:6 6F4:7 14G4:2-'],
    [hook,'3E4:2 5G4:2s 7G4:3 10E4:2- 12D4:3',
      '0F4:3 3A4:3s 6C5:5! 11A4:2 13F4:6','5D4:2- 7F4:6! 14G4:2-'],
    ['0A4:4! 4A4:2- 6C5:5! 11D5:1s 12F5:4!',
      '0E5:7 8D5:1- 9C#5:6s','', '0D5:4 4C5:2- 6A4:2 8G4:2s 10F4:6'],
    ['2D4:2- 4F4:2 6G4:6s 12A4:2-', '0Bb4:3 3G4:2 5F4:6 12Db4:3-',
      '0C4:3 3F4:3 6A4:4! 10G4:6', '0F4:15!']
  ],
  soul:[
    // A short pickup, then a long ninth. Let the next chord
    // reinterpret the top note before falling to its third.
    [climb,'2B4:5 9A4:2-f 11B4:3s','', '4Bb4:2 6A4:6s 14E4:2-'],
    ['1F4:2f 4A4:2f 6C5:4! 11A4:2- 13F4:2',
      '1G4:2 3A4:1s 4B4:3s 9A4:1- 10G4:4','',
      '3E4:2f 6G4:2 8A4:5s 14C5:2-'],
    ['1D5:2 3C5:2s 5A4:3 9C5:1- 10D5:2s 12E5:6!',
      '3D5:2 5B4:3 10G4:2- 12A4:2s 14B4:5',
      '5G4:2f 7F#4:1- 8G4:2s 10B4:4',
      '2C#5:4 7Bb4:2- 9A4:4s 14G4:2-'],
    ['0A4:7b560 9A4:2- 11G4:4s','1E4:3 5G4:2- 7A4:5s',
      '', '1G#4:4! 6B4:2 8D5:3 12B4:2-'],
    ['0C5:3 3E5:3! 6D5:1- 7C5:2s 9B4:6',
      '1A4:2 3F#4:4 9A4:1- 10G4:1 11F#4:4s','',
      '0E4:2 3G4:2 5A4:5s 11C5:2- 13D5:2s'],
    [climb,'2B4:2 4D5:2- 6B4:2 8G4:5','',
      '0F4:3 3E4:1- 4D4:6s 12A4:3f'],
    ['1D5:3f 5C5:1-f 6A4:6f','4G4:5f 10E4:2-f',
      '2F4:11b554','1Bb4:4 5A4:2s 9E4:2- 11G4:4'],
    ['0C5:3 3E5:3! 6D5:1- 7C5:2s 9B4:6',
      '1A4:2 3F#4:4 9A4:1- 10G4:1 11F#4:4s',
      '0G4:3! 4Bb4:2 6D5:4! 11C5:1- 12Bb4:3s',
      '1A4:3 5G4:1- 6E4:3 10G4:2 12A4:3s'],
    [climb,'2Bb4:2 4D5:2- 6Bb4:2 8G4:5','',
      '0D4:3! 4F4:3 8E4:1- 9D4:5s'],
    ['1G4:1- 2B4:3 5D5:4 9E5:4s','1D5:2- 3Bb4:5 10A4:1- 11G4:3s',
      '', '1A4:12f']
  ],
  prog:[
    // The wide fifth becomes a rhythmic cell in seven. Keep the top
    // voice across the pulse change, then answer in the low register.
    ['0E4:3 3B4:6! 10A4:2 12F#4:5','1G4:5 7E4:4-','',
      '0A4:3 3F#4:7 12D4:2- 14F#4:2'],
    [seven,'1A4:2 3D5:3 6A4:3! 10F#4:3','',
      '0D#4:3 3F#4:2 6B4:3! 10F#4:2p 12D#4:2'],
    [seven,'1A4:2 3D5:3 6C5:1- 7B4:2s 10A4:5',
      '2C5:3 6B4:2 8A4:2s 10E4:3', '0G4:2 3B4:3 6D5:2 8E5:5s'],
    ['0C5:4! 6B4:2 8A4:2s 10E4:4','0D5:4! 6C#5:2 8B4:2s 10F#4:4','',
      '0A4:3 3D5:4! 8A4:1- 9B4:1s 10A4:2s 12F#4:3'],
    [wide,'2F#4:3 5A4:1 6D5:6! 12E5:2s 14D5:2s','',
      '0C5:3 3B4:3 6G4:5 12A4:1- 13B4:3s'],
    [wide,'2F#4:2 4A4:2 6D5:3 9E5:1s 10F#5:6s',
      '0G5:7! 7F#5:1- 8E5:2s 10D5:1 11B4:3',
      '0D#5:6 6F#5:3 9D#5:1- 10B4:4!'],
    ['0E3:2p 3B3:3! 6A3:1p 7G3:2s 10F#3:4',
      '0F3:2p 3C4:3! 6Bb3:1- 7A3:2s 10G3:3','',
      '0F#3:2p 3A3:3 6D4:3! 10A3:2p 12F#3:2p'],
    ['0E3:2p 3B3:3 6G3:2 8A3:2s 10B3:3',
      '0F#3:2p 3A3:3 6D4:2 8E4:2s 10F#4:4s',
      '0G4:3 3B4:3 6A4:2 8G4:2s 10E4:3',
      '0D#4:3 3F#4:3 6A4:2 8B4:5s'],
    ['0G4:5 6E4:2- 8G4:3 12B4:6','2A4:4 6D5:7!','',
      '2F#4:2 4A4:2 6D5:8!'],
    [wide,'2F#4:3 5A4:1 6D5:6! 12E5:2s 14D5:2s',
      '0B4:3 3D5:5! 8E5:2s 10D5:2 12B4:6!',
      '2G4:3 5B4:1 6C5:3s 9B4:2s 12G4:4'],
    ['0B4:3 3D5:5! 9F5:7b551','0F#5:5! 6A5:3 9F#5:1 10E5:2s 12D5:3s','',
      '0Eb5:7! 7D5:3s 10C5:2s 12G4:6'],
    ['3B4:2 5D5:5! 10A4:7','2F#4:7 10D4:3-',
      '0E4:3 3B4:6 10G4:2 12F#4:4', '0E4:15!']
  ]
};
