import { LETTER_LIMITS } from '../constants/letter-limits'
import type { CreateLetterInput } from '../../types/letter'

export interface LetterFieldError {
  field: 'toName' | 'body' | 'fromName'
  message: string
}

export type ValidateLetterResult =
  | { ok: true, data: CreateLetterInput }
  | { ok: false, errors: LetterFieldError[] }

function requiredMessage(label: string): string {
  return `${label} wajib diisi.`
}

function maxLengthMessage(label: string, max: number): string {
  return `${label} maksimum ${max} karakter.`
}

export function validateLetterInput(body: unknown): ValidateLetterResult {
  if (!body || typeof body !== 'object') {
    return {
      ok: false,
      errors: [
        { field: 'toName', message: requiredMessage('Kepada') },
        { field: 'body', message: requiredMessage('Isi surat') },
      ],
    }
  }

  const input = body as Record<string, unknown>
  const errors: LetterFieldError[] = []

  const toName = typeof input.toName === 'string' ? input.toName.trim() : ''
  const letterBody = typeof input.body === 'string' ? input.body.trim() : ''
  const fromNameRaw = input.fromName

  if (!toName) {
    errors.push({ field: 'toName', message: requiredMessage('Kepada') })
  } else if (toName.length > LETTER_LIMITS.toName) {
    errors.push({
      field: 'toName',
      message: maxLengthMessage('Kepada', LETTER_LIMITS.toName),
    })
  }

  if (!letterBody) {
    errors.push({ field: 'body', message: requiredMessage('Isi surat') })
  } else if (letterBody.length > LETTER_LIMITS.body) {
    errors.push({
      field: 'body',
      message: maxLengthMessage('Isi surat', LETTER_LIMITS.body),
    })
  }

  let fromName: string | null = null
  if (fromNameRaw !== undefined && fromNameRaw !== null && fromNameRaw !== '') {
    if (typeof fromNameRaw !== 'string') {
      errors.push({
        field: 'fromName',
        message: 'Dari harus berupa teks.',
      })
    } else {
      const trimmed = fromNameRaw.trim()
      if (trimmed.length > LETTER_LIMITS.fromName) {
        errors.push({
          field: 'fromName',
          message: maxLengthMessage('Dari', LETTER_LIMITS.fromName),
        })
      } else if (trimmed) {
        fromName = trimmed
      }
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors }
  }

  return {
    ok: true,
    data: { toName, body: letterBody, fromName },
  }
}

export function errorsByField(errors: LetterFieldError[]): Partial<Record<LetterFieldError['field'], string>> {
  return Object.fromEntries(errors.map(error => [error.field, error.message]))
}
