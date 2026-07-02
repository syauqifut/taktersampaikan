<script setup lang="ts">
import type { LetterPublic } from '~/types/letter'

useHead({
  title: 'Tak Tersampaikan',
  meta: [
    {
      name: 'description',
      content: 'Surat publik anonim yang tak pernah atau tidak bisa disampaikan — dibaca dan ditulis tanpa identitas.',
    },
  ],
})

const {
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
} = useLetterFeed()

const { isOpen: composeOpen, open: openCompose } = useComposeModal()

const sentinel = ref<HTMLElement | null>(null)
const highlightedLetterId = ref<string | null>(null)

function onWriteClick() {
  openCompose()
}

function onLetterSubmitted(letter: LetterPublic) {
  insertLetterAtRandom(letter)
  highlightedLetterId.value = letter.id

  window.setTimeout(() => {
    if (highlightedLetterId.value === letter.id) {
      highlightedLetterId.value = null
    }
  }, 600)
}

onMounted(() => {
  refresh()
})

const observer = import.meta.client
  ? new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) {
          return
        }
        if (loading.value || loadingMore.value || !hasMore.value || loadMoreError.value) {
          return
        }
        loadMore()
      },
      { rootMargin: '240px' },
    )
  : null

watch(sentinel, (element, previous) => {
  if (!observer) {
    return
  }
  if (previous) {
    observer.unobserve(previous)
  }
  if (element) {
    observer.observe(element)
  }
})

onUnmounted(() => {
  observer?.disconnect()
})
</script>

<template>
  <div class="feed-page">
    <div class="feed-page__inner">
      <FeedHeader />

      <div
        v-if="loading && letters.length === 0"
        class="feed-page__skeletons"
        aria-busy="true"
        aria-label="Memuat surat"
      >
        <FeedLetterCardSkeleton
          v-for="index in 4"
          :key="index"
        />
      </div>

      <FeedError
        v-else-if="error && letters.length === 0"
        @retry="retry"
      />

      <FeedEmpty
        v-else-if="!loading && !error && letters.length === 0"
        @write="onWriteClick"
      />

      <div
        v-else
        class="feed-page__list feed-fade-in"
      >
        <FeedLetterCard
          v-for="letter in letters"
          :key="letter.id"
          :letter="letter"
          :highlight="letter.id === highlightedLetterId"
        />

        <FeedLetterCardSkeleton
          v-if="loadingMore"
          compact
        />

        <FeedError
          v-if="loadMoreError"
          compact
          message="Gagal memuat surat berikutnya. Mau coba lagi?"
          @retry="retry"
        />

        <div
          v-if="hasMore && !loadMoreError && !loadingMore"
          ref="sentinel"
          class="feed-page__sentinel"
          aria-hidden="true"
        />
      </div>
    </div>

    <FeedWriteFab @click="onWriteClick" />

    <ComposeModal
      v-model:open="composeOpen"
      @submitted="onLetterSubmitted"
    />
  </div>
</template>

<style scoped>
.feed-page {
  min-height: 100vh;
  padding: 28px var(--feed-padding-x) 96px;
}

.feed-page__inner {
  max-width: var(--feed-max-width);
  margin: 0 auto;
}

.feed-page__skeletons,
.feed-page__list {
  display: flex;
  flex-direction: column;
  gap: var(--card-gap);
}

.feed-page__sentinel {
  height: 1px;
}
</style>
