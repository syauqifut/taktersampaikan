<script setup lang="ts">
import { errorsByField, validateLetterInput } from '~/shared/utils/validate-letter'
import type { CreateLetterResponse, LetterPublic, LetterValidationErrorResponse } from '~/types/letter'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  'update:open': [boolean]
  submitted: [LetterPublic]
}>()

const toName = ref('')
const body = ref('')
const fromName = ref('')
const fieldErrors = ref<Partial<Record<'toName' | 'body' | 'fromName', string>>>({})
const submitError = ref('')
const submitting = ref(false)
const entered = ref(false)
const contentHidden = ref(false)
const shellExiting = ref(false)
const mounted = ref(false)

function resetForm() {
  toName.value = ''
  body.value = ''
  fromName.value = ''
  fieldErrors.value = {}
  submitError.value = ''
  submitting.value = false
  contentHidden.value = false
  shellExiting.value = false
}

function fieldError(field: 'toName' | 'body' | 'fromName') {
  return fieldErrors.value[field]
}

function handleClose() {
  if (submitting.value || shellExiting.value) {
    return
  }
  emit('update:open', false)
}

function onOverlayClick() {
  handleClose()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.open && !submitting.value && !shellExiting.value) {
    handleClose()
  }
}

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      mounted.value = true
      resetForm()
      document.body.style.overflow = 'hidden'
      entered.value = false
      await nextTick()
      requestAnimationFrame(() => {
        entered.value = true
      })
      return
    }

    if (!shellExiting.value) {
      mounted.value = false
      entered.value = false
      document.body.style.overflow = ''
      resetForm()
    }
  },
)

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})

function delay(ms: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms)
  })
}

async function playSuccessAnimation(letter: LetterPublic) {
  contentHidden.value = true
  await delay(280)

  shellExiting.value = true
  await delay(420)

  emit('update:open', false)
  mounted.value = false
  entered.value = false
  shellExiting.value = false
  contentHidden.value = false
  document.body.style.overflow = ''
  resetForm()
  emit('submitted', letter)
}

async function handleSubmit() {
  fieldErrors.value = {}
  submitError.value = ''

  const result = validateLetterInput({
    toName: toName.value,
    body: body.value,
    fromName: fromName.value || null,
  })

  if (!result.ok) {
    fieldErrors.value = errorsByField(result.errors)
    return
  }

  submitting.value = true

  try {
    const response = await $fetch<CreateLetterResponse>('/api/letters', {
      method: 'POST',
      body: result.data,
    })
    await playSuccessAnimation(response.letter)
  } catch (error: unknown) {
    submitting.value = false
    const fetchError = error as {
      statusCode?: number
      data?: LetterValidationErrorResponse
    }

    if (fetchError.statusCode === 400 && fetchError.data?.errors) {
      fieldErrors.value = errorsByField(fetchError.data.errors)
    } else {
      submitError.value = 'Surat belum sempat terkirim. Coba lagi sebentar.'
    }
  }
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="mounted"
      class="compose-root"
    >
      <div
        class="compose-overlay"
        :class="{
          'compose-overlay--visible': entered && !shellExiting,
          'compose-overlay--exit': shellExiting,
        }"
        aria-hidden="true"
        @click="onOverlayClick"
      />

      <div
        class="compose-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="compose-title"
        @click.self="onOverlayClick"
      >
        <div
          class="compose-modal"
          :class="{
            'compose-modal--entered': entered && !shellExiting,
            'compose-modal--exit': shellExiting,
          }"
        >
          <div class="air-mail-stripe air-mail-stripe--frame">
            <div class="compose-modal__panel">
              <div
                class="compose-modal__content"
                :class="{ 'compose-modal__content--hidden': contentHidden }"
              >
                <form
                  class="compose-form"
                  @submit.prevent="handleSubmit"
                >
                  <h2
                    id="compose-title"
                    class="compose-form__title"
                  >
                    Tulis surat
                  </h2>

                  <div class="compose-field">
                    <label
                      class="compose-field__label"
                      for="compose-to"
                    >
                      Kepada
                    </label>
                    <input
                      id="compose-to"
                      v-model="toName"
                      class="compose-field__input"
                      type="text"
                      maxlength="150"
                      placeholder="diriku 2017, ayah, seseorang yang pernah singgah..."
                      autocomplete="off"
                      :aria-invalid="!!fieldError('toName')"
                      :aria-describedby="fieldError('toName') ? 'compose-to-error' : undefined"
                    >
                    <p
                      v-if="fieldError('toName')"
                      id="compose-to-error"
                      class="compose-field__error"
                    >
                      {{ fieldError('toName') }}
                    </p>
                  </div>

                  <div class="compose-field">
                    <label
                      class="compose-field__label"
                      for="compose-body"
                    >
                      Isi surat
                    </label>
                    <textarea
                      id="compose-body"
                      v-model="body"
                      class="compose-field__textarea"
                      maxlength="5000"
                      rows="6"
                      placeholder="Tuliskan apa yang selama ini tak sempat kau sampaikan..."
                      :aria-invalid="!!fieldError('body')"
                      :aria-describedby="fieldError('body') ? 'compose-body-error' : undefined"
                    />
                    <p
                      v-if="fieldError('body')"
                      id="compose-body-error"
                      class="compose-field__error"
                    >
                      {{ fieldError('body') }}
                    </p>
                  </div>

                  <div class="compose-field">
                    <label
                      class="compose-field__label"
                      for="compose-from"
                    >
                      Dari
                    </label>
                    <input
                      id="compose-from"
                      v-model="fromName"
                      class="compose-field__input"
                      type="text"
                      maxlength="150"
                      placeholder="namamu, atau biarkan kosong"
                      autocomplete="off"
                      :aria-invalid="!!fieldError('fromName')"
                      :aria-describedby="fieldError('fromName') ? 'compose-from-error' : undefined"
                    >
                    <p
                      v-if="fieldError('fromName')"
                      id="compose-from-error"
                      class="compose-field__error"
                    >
                      {{ fieldError('fromName') }}
                    </p>
                  </div>

                  <p class="compose-form__disclaimer">
                    Surat ini akan terlihat oleh siapa saja yang membuka halaman ini — ditulis anonim, dibaca bersama.
                  </p>

                  <p
                    v-if="submitError"
                    class="compose-form__submit-error"
                    role="alert"
                  >
                    {{ submitError }}
                  </p>

                  <ComposeStampButton :loading="submitting" />
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.compose-root {
  position: fixed;
  inset: 0;
  z-index: 100;
}

.compose-overlay {
  position: absolute;
  inset: 0;
  background: rgb(59 46 34 / 42%);
  opacity: 0;
  transition: opacity 200ms ease;
}

.compose-overlay--visible {
  opacity: 1;
}

.compose-overlay--exit {
  opacity: 0;
  transition: opacity 400ms ease;
}

.compose-dialog {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px var(--feed-padding-x);
  pointer-events: none;
}

.compose-modal {
  width: 100%;
  max-width: var(--feed-max-width);
  pointer-events: auto;
  opacity: 0;
  transform: scale(0.95);
  transition:
    opacity 200ms ease,
    transform 200ms ease;
}

.compose-modal--entered {
  opacity: 1;
  transform: scale(1);
}

.compose-modal--exit {
  opacity: 0;
  transform: translateY(-48px);
  transition:
    opacity 400ms ease,
    transform 400ms ease;
}

.compose-modal__panel {
  background: var(--color-paper-card);
  min-height: 120px;
}

.compose-modal__content {
  transition: opacity 280ms ease;
}

.compose-modal__content--hidden {
  opacity: 0;
  pointer-events: none;
}

.compose-form {
  padding: 22px 20px 20px;
}

.compose-form__title {
  margin: 0 0 20px;
  font-family: var(--font-serif);
  font-size: 22px;
  font-weight: 600;
  color: var(--color-ink);
}

.compose-field {
  margin-bottom: 16px;
}

.compose-field__label {
  display: block;
  margin-bottom: 6px;
  font-family: var(--font-ui);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-ink-muted);
}

.compose-field__input,
.compose-field__textarea {
  display: block;
  width: 100%;
  padding: 10px 12px;
  border: 1px solid rgb(59 46 34 / 14%);
  border-radius: 2px;
  background: var(--color-paper);
  color: var(--color-ink);
  font-family: var(--font-ui);
  font-size: 14px;
  line-height: 1.5;
  transition: border-color 0.15s ease;
}

.compose-field__textarea {
  resize: vertical;
  min-height: 132px;
}

.compose-field__input:focus,
.compose-field__textarea:focus {
  outline: none;
  border-color: rgb(59 46 34 / 32%);
}

.compose-field__input[aria-invalid='true'],
.compose-field__textarea[aria-invalid='true'] {
  border-color: var(--color-wax);
}

.compose-field__error {
  margin: 6px 0 0;
  font-family: var(--font-ui);
  font-size: 12px;
  color: var(--color-wax);
}

.compose-form__disclaimer {
  margin: 4px 0 18px;
  font-family: var(--font-ui);
  font-size: 12px;
  line-height: 1.55;
  color: var(--color-ink-muted);
}

.compose-form__submit-error {
  margin: 0 0 12px;
  font-family: var(--font-ui);
  font-size: 13px;
  color: var(--color-wax);
}
</style>
