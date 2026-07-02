<script setup lang="ts">
withDefaults(defineProps<{
  compact?: boolean
}>(), {
  compact: false,
})
</script>

<template>
  <div
    class="letter-skeleton skeleton-pulse"
    :class="{ 'letter-skeleton--compact': compact }"
    aria-hidden="true"
  >
    <div class="letter-skeleton__stripe" />
    <div class="letter-skeleton__content">
      <div class="letter-skeleton__to">
        <div class="letter-skeleton__block letter-skeleton__block--to" />
      </div>
      <div class="letter-skeleton__block letter-skeleton__block--body" />
      <div
        v-if="!compact"
        class="letter-skeleton__block letter-skeleton__block--body-short"
      />
      <div class="letter-skeleton__footer">
        <div class="letter-skeleton__block letter-skeleton__block--from" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.letter-skeleton {
  display: flex;
  background: var(--color-paper-card);
  border: 1px solid rgb(59 46 34 / 10%);
  box-shadow: 0 1px 3px rgb(59 46 34 / 6%);
  overflow: hidden;
}

.letter-skeleton--compact .letter-skeleton__content {
  padding-top: 14px;
  padding-bottom: 14px;
}

.letter-skeleton--compact .letter-skeleton__block--body-short {
  display: none;
}

.letter-skeleton__stripe {
  width: var(--airmail-stripe-width);
  flex-shrink: 0;
  background: var(--color-skeleton);
}

.letter-skeleton__content {
  flex: 1;
  padding: var(--card-padding);
}

.letter-skeleton__block {
  border-radius: 3px;
  background: var(--color-skeleton);
}

.letter-skeleton__block--to {
  width: 50%;
  height: 14px;
  margin-bottom: 10px;
}

.letter-skeleton__block--body {
  width: 100%;
  height: 17px;
  margin-bottom: 8px;
}

.letter-skeleton__block--body-short {
  width: 78%;
  height: 17px;
  margin-bottom: 16px;
}

.letter-skeleton__footer {
  display: flex;
  justify-content: flex-end;
}

.letter-skeleton__block--from {
  width: 38%;
  height: 13px;
}
</style>
