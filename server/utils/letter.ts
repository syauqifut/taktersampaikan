import { Prisma } from '@prisma/client'

/** Jumlah surat per batch feed — spec §3.1 */
export const FEED_BATCH_SIZE = 20

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

interface RawLetterRow {
  id: string
  toName: string
  body: string
  fromName: string | null
  createdAt: Date
}

export function parseExcludeIds(raw: unknown): string[] {
  if (raw === undefined || raw === null || raw === '') {
    return []
  }

  const values = Array.isArray(raw)
    ? raw.flatMap(item => (typeof item === 'string' ? item.split(',') : []))
    : typeof raw === 'string'
      ? raw.split(',')
      : []

  return [...new Set(
    values
      .map(id => id.trim())
      .filter(id => UUID_RE.test(id)),
  )]
}

export function serializeLetter(letter: {
  id: string
  toName: string
  body: string
  fromName: string | null
  createdAt: Date
}) {
  return {
    id: letter.id,
    toName: letter.toName,
    body: letter.body,
    fromName: letter.fromName,
    createdAt: letter.createdAt.toISOString(),
  }
}

export async function fetchRandomPublicLetters(
  excludeIds: string[],
  limit = FEED_BATCH_SIZE,
) {
  const whereExclude = excludeIds.length > 0
    ? Prisma.sql`AND id NOT IN (${Prisma.join(excludeIds.map(id => Prisma.sql`${id}::uuid`))})`
    : Prisma.empty

  const rows = await prisma.$queryRaw<RawLetterRow[]>`
    SELECT
      id,
      to_name AS "toName",
      body,
      from_name AS "fromName",
      created_at AS "createdAt"
    FROM letters
    WHERE visibility = 'public'
    ${whereExclude}
    ORDER BY random()
    LIMIT ${limit + 1}
  `

  const hasMore = rows.length > limit
  const letters = hasMore ? rows.slice(0, limit) : rows

  return {
    letters: letters.map(serializeLetter),
    hasMore,
  }
}
