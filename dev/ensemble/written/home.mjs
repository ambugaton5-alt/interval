// Where the band's book lives on this computer. It holds other people's rhythms, so it stays here: outside the repository, and never on a public page.
import fs from 'node:fs'; import path from 'node:path';
const HERE = path.join(process.env.IV_MADE || 'G:/interval-band', 'people');
export const BOOK = path.join(HERE, 'band.bin'), SOLOS = path.join(HERE, 'solos.bin'); // the band’s, and the soloist’s
/** Teaches the band what is in the book, and the soloist what is in theirs. Says whether the band had one. */
export async function readBook(file = BOOK, solos = SOLOS) {
  if (fs.existsSync(solos)) { const { open } = await import('../../src/ensemble/leads/book.mjs'), { listenTo } = await import('../../src/ensemble/leads/player.mjs'); try { listenTo(open(fs.readFileSync(solos))); } catch (e) { console.error(`The soloist plays the way it did before: ${e.message}`); } }
  if (!fs.existsSync(file)) return false; const { open } = await import('../../src/ensemble/people/book.mjs'), { learnFrom } = await import('../../src/ensemble/people/live.mjs'); try { learnFrom(open(fs.readFileSync(file))); return true; } catch (e) { console.error(`The band plays the way it did before: ${e.message}`); return false; }
}
