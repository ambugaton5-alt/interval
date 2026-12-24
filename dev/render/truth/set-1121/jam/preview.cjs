'use strict';
// Shared disposable Jam preview settings and harmonic fixture.
async function chart(p) {
  await p.waitForFunction(() => window.IVJam?.snapshot()?.song);
  await p.evaluate(() => {
    const j = document.querySelector('.iv-jam').__jam, B = IntervalBand;
    const song = structuredClone(j.song());
    song.sections[0].chords = ['I','IV','V','I'].map(r => [B.chordOf(r)]);
    song.sections[0].bars = 4;
    B.saveSong(B.songId, song);
    j.selectSection(0);
  });
}
function profile({phone,theme,tier}) {
  if (sessionStorage.getItem('jamPreview')) return;
  sessionStorage.setItem('jamPreview','1');
  localStorage.setItem('interval.tour.v1','done');
  localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
  localStorage.setItem('interval.quality.visual', tier || (phone ? 'standard' : 'high'));
}
const phoneSize = {viewport:{width:412,height:749}, deviceScaleFactor:2, hasTouch:true, isMobile:true};
module.exports={profile,phoneSize,chart};
