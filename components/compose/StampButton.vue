<script setup lang="ts">
defineProps<{
  loading?: boolean
}>()
</script>

<template>
  <button
    type="submit"
    class="stamp-button"
    :disabled="loading"
    :aria-busy="loading"
  >
    <span class="stamp-button__label">
      {{ loading ? 'Mengirim...' : 'Segel dan kirim surat' }}
    </span>
  </button>
</template>

<style scoped>
.stamp-button {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 48px;
  padding: 14px 20px;
  border: none;
  background: var(--color-wax);
  color: var(--color-paper-card);
  font-family: var(--font-ui);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.02em;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

/* Garis putus-putus tipis di dalam — detail perforasi §4.5 */
.stamp-button::after {
  content: '';
  position: absolute;
  inset: 7px 10px;
  border: 1px dashed rgb(243 238 227 / 40%);
  pointer-events: none;
}

.stamp-button:hover:not(:disabled) {
  background: var(--color-wax-hover);
}

.stamp-button:disabled {
  cursor: not-allowed;
  opacity: 0.92;
}

.stamp-button__label {
  position: relative;
  z-index: 1;
}
</style>
