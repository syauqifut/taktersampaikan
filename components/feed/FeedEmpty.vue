<script setup lang="ts">
defineEmits<{
  write: []
}>()
</script>

<template>
  <div class="feed-empty">
    <p class="feed-empty__text">
      Belum ada surat yang dilepas di sini.
      Mungkin surat pertamamu bisa jadi awal — tulis apa yang selama ini tak sempat kau sampaikan.
    </p>
    <button
      type="button"
      class="feed-empty__action"
      @click="$emit('write')"
    >
      Tulis surat
    </button>
  </div>
</template>

<style scoped>
.feed-empty {
  padding: 32px 8px;
  text-align: center;
}

.feed-empty__text {
  margin: 0 0 20px;
  font-family: var(--font-serif);
  font-size: 16px;
  line-height: 1.65;
  color: var(--color-ink-muted);
}

.feed-empty__action {
  padding: 10px 20px;
  border: 1px solid var(--color-wax);
  border-radius: 999px;
  background: transparent;
  font-family: var(--font-ui);
  font-size: 14px;
  font-weight: 500;
  color: var(--color-wax);
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.feed-empty__action:hover {
  background: var(--color-wax);
  color: var(--color-paper);
}
</style>
