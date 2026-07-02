<script setup lang="ts">
</script>

<template>
  <header class="feed-header">
    <h1 class="feed-header__title">
      Tak Tersampaikan
    </h1>
    <p class="feed-header__subtitle">
      Surat-surat yang tak pernah sampai
    </p>
  </header>
</template>

<style scoped>
.feed-header {
  margin-bottom: 24px;
}

.feed-header__stripe {
  margin-top: 16px;
  margin-bottom: 0;
}

.feed-header__title {
  margin: 0 0 6px;
  font-family: var(--font-serif);
  font-size: 23px;
  font-weight: 600;
  line-height: 1.25;
  color: var(--color-ink);
}

.feed-header__subtitle {
  margin: 0;
  font-family: var(--font-ui);
  font-size: 13px;
  color: var(--color-ink-muted);
  line-height: 1.5;
}
</style>
