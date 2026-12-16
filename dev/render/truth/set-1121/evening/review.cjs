// Start the comparison on the quiet night board at playing size.
module.exports=html=>html
  .replaceAll('The window and the porcelain','Porcelain by lamplight')
  .replaceAll('Studio','Evening')
  .replace('value="light" checked','value="light"')
  .replace('value="dark"','value="dark" checked')
  .replace('value="180" checked','value="180"')
  .replace('value="-1"','value="-1" checked')
  .replace('right=false,lit=2','right=false,lit=-1')
  .replace('Switch to Previous for the same notes in the last study. Watch the window reflected in the curved edges and the cast on the paper.',
    'Switch between Previous and Evening to compare the unlit letters and the shadow under each piece. Day shows the unchanged daylight reference.')
  .replace('Move the window','Move the lamp')
  .replace('Note light</label>', 'Note light control</label>')
  .replace('Camera exposure is fixed.', 'Camera exposure is fixed. The night preset adds 0.32 stops to the light inside the face.')
  .replace('At a glance','Rest and attack')
  .replace('Check the green cast on the paper beside C and the amber pool around E.',
    'Check C and the ivory E at rest, then select 180 ms to see both sound.')
  .replace('figure img{','figure img#old, figure img#new{max-width:384px;margin:auto}figure img{')
  .replace('Desktop Chrome, simulated','Shown at playing size where space allows. Desktop Chrome, simulated');
