// Keep the song's own mix intact. These choices apply only to this visit.
export const tones = [
  { label: 'Song', rig: '' },
  { label: 'Clean', rig: 'CLEAN', db: 6.36 },
  { label: 'Edge', rig: 'EDGE', db: 0 },
  { label: 'Drive', rig: 'SOLO', db: -8.24 }
]

export function leadMix(original, rig) {
  const picked = tones.find(t => t.rig === rig)
  const sound = { ...original.sound }, level = { ...original.level }
  if (picked?.rig) {
    sound.lead = picked.rig
    level.lead = picked.db
  }
  return { sound, level }
}
