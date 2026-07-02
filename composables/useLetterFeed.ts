import type { LetterPublic, LettersListResponse } from '~/types/letter'

export function useLetterFeed() {
  const letters = ref<LetterPublic[]>([])
  const hasMore = ref(true)
  const loading = ref(false)
  const loadingMore = ref(false)
  const error = ref(false)
  const loadMoreError = ref(false)

  async function fetchBatch(isInitial: boolean) {
    if (isInitial) {
      loading.value = true
      error.value = false
    } else {
      if (loading.value || loadingMore.value || !hasMore.value) {
        return
      }
      loadingMore.value = true
      loadMoreError.value = false
    }

    try {
      const exclude = letters.value.map(letter => letter.id).join(',')
      const data = await $fetch<LettersListResponse>('/api/letters', {
        query: exclude ? { exclude } : undefined,
      })

      if (isInitial) {
        letters.value = data.letters
      } else {
        letters.value.push(...data.letters)
      }

      hasMore.value = data.hasMore
    } catch {
      if (isInitial || letters.value.length === 0) {
        error.value = true
      } else {
        loadMoreError.value = true
      }
    } finally {
      loading.value = false
      loadingMore.value = false
    }
  }

  async function refresh() {
    letters.value = []
    hasMore.value = true
    loadMoreError.value = false
    await fetchBatch(true)
  }

  async function loadMore() {
    await fetchBatch(false)
  }

  async function retry() {
    if (letters.value.length === 0) {
      await refresh()
    } else {
      loadMoreError.value = false
      await fetchBatch(false)
    }
  }

  function insertLetterAtRandom(letter: LetterPublic) {
    if (letters.value.length === 0) {
      letters.value = [letter]
      return
    }

    const index = Math.floor(Math.random() * (letters.value.length + 1))
    letters.value.splice(index, 0, letter)
  }

  return {
    letters,
    hasMore,
    loading,
    loadingMore,
    error,
    loadMoreError,
    refresh,
    loadMore,
    retry,
    insertLetterAtRandom,
  }
}
