export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const excludeIds = parseExcludeIds(query.exclude)

  return fetchRandomPublicLetters(excludeIds)
})
