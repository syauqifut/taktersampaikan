<script setup lang="ts">
defineProps<{
  message?: string
  compact?: boolean
}>()

defineEmits<{
  retry: []
}>()
</script>

<template>
  <div
    class="feed-error"
    :class="{ 'feed-error--compact': compact }"
    role="alert"
  >
    <p class="feed-error__text">
      {{ message ?? 'Surat-surat ini sepertinya belum sempat sampai. Mau coba muat ulang?' }}
    </p>
    <button
      type="button"
      class="feed-error__retry"
      @click="$emit('retry')"
    >
      Coba lagi
    </button>
  </div>
</template>

<style scoped>
.feed-error {
  padding: 28px 8px;
  text-align: center;
}

.feed-error--compact {
  padding: 16px 0 8px;
}

.feed-error__text {
  margin: 0 0 16px;
  font-family: var(--font-ui);
  font-size: 14px;
  line-height: 1.55;
  color: var(--color-ink-muted);
}

.feed-error--compact .feed-error__text {
  margin-bottom: 10px;
  font-size: 13px;
}

.feed-error__retry {
  padding: 8px 18px;
  border: 1px solid var(--color-ink-muted);
  border-radius: 999px;
  background: transparent;
  font-family: var(--font-ui);
  font-size: 13px;
  font-weight: 500;
  color: var(--color-ink);
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease;
}

.feed-error__retry:hover {
  border-color: var(--color-ink);
  color: var(--color-ink);
}
</style>
