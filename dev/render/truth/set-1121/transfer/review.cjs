module.exports=html=>require('../evening/review.cjs')(html)
  .replaceAll('Porcelain by lamplight','Light between notes')
  .replaceAll('Evening','Reflections')
  .replace('value="-1" checked','value="-1"')
  .replace('value="180"','value="180" checked')
  .replace('right=false,lit=-1','right=false,lit=6')
  .replace('id="all"', 'id="duet">G + B♭</button><button id="all"')
  .replace('Switch between Previous and Reflections to compare the unlit letters and the shadow under each piece. Day shows the unchanged daylight reference.',
    'With G and B♭ sounding together, look for green and blue on the two edges of the silent E. Switch to Previous for the same notes in the last study.')
  .replace('Rest and attack','Two colours on ivory')
  .replace('At rest</figcaption>','Previous</figcaption>')
  .replace('Peak</figcaption>','Reflections</figcaption>')
  .replace('Four unlit notes','G and B flat sounding in the last study')
  .replace('All four notes lit','Green and blue reflections on the unlit ivory E')
  .replace('Check C and the ivory E at rest, then select 180 ms to see both sound.',
    'At 180 ms, check the top of the ivory G just below the sounding jade C.')
  .replace('<button id="reset">','<label for="spacing">Spacing</label><input type="range" id="spacing" min="29" max="39" step=".5" value="36"><output id="gap" for="spacing">36</output><button id="reset">')
  .replace("'chord','peak']", "'chord','peak','duet']")
  .replace("[value('version'),theme,'rest']", "['old',theme,'duet']")
  .replace("[value('version'),theme,'peak']", "['new',theme,'duet']")
  .replace(/  get\('setting'\).*\n/,`  get('setting').textContent='Fixed camera, spacing and strike intensity in both images.';
  get('duet').setAttribute('aria-pressed',String(lit===6));
  const spacing=get('spacing');
  spacing.disabled=before||!!window.traceError;
  const pitch=spacing.disabled?36:Number(spacing.value);
  get('gap').textContent=pitch;
  marks.forEach((k,i)=>k.x=72+(i-1.5)*pitch);
`)
  .replace("String(lit===i)","String(lit===i||(lit===6&&(i===1||i===3)))")
  .replace('(!right&&','(!right&&pitch===36&&')
  .replace('=>lit>=4||lit===i','=>lit===6?(i===1||i===3):lit>=4||lit===i')
  .replace('Math.floor(4*(e.clientX-r.left)/r.width)','Math.round(1.5+(144*(e.clientX-r.left)/r.width-72)/(marks[1].x-marks[0].x))')
  .replace("get('rest').onclick=", "get('spacing').oninput=show;get('duet').onclick=()=>{lit=6;show()};get('rest').onclick=")
  .replace("right=false;get('lift')","right=false;get('spacing').value='36';get('lift')");
