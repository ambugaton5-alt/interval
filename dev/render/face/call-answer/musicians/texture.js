import { FAMILY } from '../../../../src/ensemble/styles.mjs'

// The doubled riff under a melody is much denser than a single comping
// instrument. Leave a singer’s space even with both guitars going.
export function heavy(style) {
  return !!FAMILY[style]?.heavy || style === 'lowriff' || style === 'gallop'
}

export function balance(instrument, style) {
  if (!heavy(style)) return 0
  return instrument === 'sax' ? 4 : 2.8
}
