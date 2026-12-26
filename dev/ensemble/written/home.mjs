// Where the band's book lives on this computer. It holds other people's rhythms, so it stays here: outside the repository, and never on a public page.
import fs from 'node:fs'; import path from 'node:path';
export const BOOK = path.join(process.env.IV_MADE || 'G:/interval-band', 'people', 'band.bin');
/** Teaches the band what is in the book. Says whether there was one. */
export async function readBook(file = BOOK) {
  if (!fs.existsSync(file)) return false; const { open } = await import('../../src/ensemble/people/book.mjs'), { learnFrom } = await import('../../src/ensemble/people/live.mjs'); try { learnFrom(open(fs.readFileSync(file))); return true; } catch (e) { console.error(`The band plays the way it did before: ${e.message}`); return false; }
}
