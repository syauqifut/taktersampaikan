export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const result = validateLetterInput(body)

  if (!result.ok) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Validasi gagal',
      data: { errors: result.errors },
    })
  }

  const letter = await prisma.letter.create({
    data: {
      toName: result.data.toName,
      body: result.data.body,
      fromName: result.data.fromName ?? null,
      visibility: 'public',
    },
  })

  return {
    letter: serializeLetter(letter),
  }
})
