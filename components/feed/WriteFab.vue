<script setup lang="ts">
defineEmits<{
  click: []
}>()
</script>

<template>
  <button
    type="button"
    class="write-fab"
    aria-label="Tulis surat"
    @click="$emit('click')"
  >
    <svg
      class="write-fab__icon"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M4 20h4l10.5-10.5a1.5 1.5 0 0 0-4.24-4.24L3.76 15.76A1 1 0 0 0 4 17v3z"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M13.5 6.5l4 4"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="round"
      />
    </svg>
  </button>
</template>

<style scoped>
.write-fab {
  position: fixed;
  right: 20px;
  bottom: 24px;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: var(--color-wax);
  color: var(--color-paper);
  cursor: pointer;
  box-shadow: 0 4px 14px rgb(59 46 34 / 22%);
  transition: background-color 0.15s ease, transform 0.15s ease;
}

.write-fab:hover {
  background: var(--color-wax-hover);
  transform: scale(1.04);
}

.write-fab:active {
  transform: scale(0.98);
}

.write-fab__icon {
  width: 22px;
  height: 22px;
}
</style>
