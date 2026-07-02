/** Batas karakter field surat — spec §2.2 */
export const LETTER_LIMITS = {
  toName: 150,
  body: 5000,
  fromName: 150,
} as const

export type LetterLimitField = keyof typeof LETTER_LIMITS
