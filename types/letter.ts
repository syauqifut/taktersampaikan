export type { LetterVisibility } from '@prisma/client'

/** Payload POST /api/letters — field compose §3.3 */
export interface CreateLetterInput {
  toName: string
  body: string
  fromName?: string | null
}

/** Respons surat publik di feed */
export interface LetterPublic {
  id: string
  toName: string
  body: string
  fromName: string | null
  createdAt: string
}

export interface CreateLetterResponse {
  letter: LetterPublic
}

export interface LettersListResponse {
  letters: LetterPublic[]
  hasMore: boolean
}

export interface LetterValidationErrorResponse {
  errors: Array<{
    field: 'toName' | 'body' | 'fromName'
    message: string
  }>
}
