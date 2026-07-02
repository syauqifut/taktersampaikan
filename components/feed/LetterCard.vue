<script setup lang="ts">
import type { LetterPublic } from '~/types/letter'
import { FEED_BODY_COLLAPSE_CHARS, FEED_BODY_COLLAPSE_LINES } from '~/shared/constants/feed'

const props = defineProps<{
  letter: LetterPublic
  highlight?: boolean
}>()

const isLongBody = computed(() => props.letter.body.length > FEED_BODY_COLLAPSE_CHARS)

const fromDisplay = computed(() =>
  props.letter.fromName?.trim() || null,
)
</script>

<template>
  <article
    class="letter-card"
    :class="{ 'letter-card--highlight': highlight }"
  >
    <div
      class="air-mail-stripe air-mail-stripe--card-edge"
      aria-hidden="true"
    />
    <div class="letter-card__content">
      <p class="letter-card__to">
        <span class="letter-card__label">Kepada</span>
        <span class="letter-card__name">{{ letter.toName }}</span>
      </p>

      <div
        class="letter-card__body-wrap"
        :class="{ 'letter-card__body-wrap--collapsed': isLongBody }"
        :style="isLongBody ? { '--collapse-lines': FEED_BODY_COLLAPSE_LINES } : undefined"
      >
        <p class="letter-card__body">
          {{ letter.body }}
        </p>
      </div>

      <footer class="letter-card__footer">
        <p class="letter-card__from">
          {{ fromDisplay }}
        </p>
      </footer>
    </div>
  </article>
</template>

<style scoped>
.letter-card {
  display: flex;
  background: var(--color-paper-card);
  border: 1px solid rgb(59 46 34 / 10%);
  box-shadow: 0 1px 3px rgb(59 46 34 / 6%);
  overflow: hidden;
}

.letter-card--highlight {
  animation: fade-in 0.35s ease-out;
}

.letter-card__content {
  flex: 1;
  min-width: 0;
  padding: var(--card-padding);
}

.letter-card__to {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.35em 0.5em;
  margin: 0 0 10px;
}

.letter-card__label {
  font-family: var(--font-ui);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: var(--color-ink-faint);
}

.letter-card__name {
  font-family: var(--font-serif);
  font-size: 15px;
  font-weight: 500;
  line-height: 1.35;
  color: var(--color-ink-context);
}

.letter-card__body-wrap {
  position: relative;
  margin-bottom: 14px;
}

.letter-card__body-wrap--collapsed {
  max-height: calc(1.9em * var(--collapse-lines, 10));
  overflow: hidden;
}

.letter-card__body-wrap--collapsed::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 3.5em;
  background: linear-gradient(to bottom, transparent, var(--color-paper-card));
  pointer-events: none;
}

.letter-card__body {
  margin: 0;
  font-family: var(--font-typewriter);
  font-size: 18px;
  font-weight: 400;
  line-height: 1.85;
  color: var(--color-ink);
  white-space: pre-wrap;
  word-break: break-word;
}

.letter-card__footer {
  display: flex;
  justify-content: flex-end;
}

.letter-card__from {
  margin: 0;
  max-width: 100%;
  font-family: var(--font-serif);
  font-size: 13px;
  font-weight: 400;
  font-style: italic;
  line-height: 1.4;
  color: var(--color-ink-muted);
  text-align: right;
}
</style>
