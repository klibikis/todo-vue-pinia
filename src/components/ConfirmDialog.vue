<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue'

defineProps<{ title: string; message: string; confirmLabel: string }>()

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const confirmButton = useTemplateRef<HTMLButtonElement>('confirmButton')
let previouslyFocused: Element | null = null

const onKeydown = (event: KeyboardEvent): void => {
  if (event.key === 'Escape') emit('cancel')
}

onMounted(() => {
  previouslyFocused = document.activeElement
  document.addEventListener('keydown', onKeydown)
  confirmButton.value?.focus()
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
    previouslyFocused.focus()
  }
})
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('cancel')">
    <div class="modal modal-small" role="alertdialog" aria-modal="true" :aria-label="title">
      <h2>{{ title }}</h2>
      <p class="dialog-message">{{ message }}</p>
      <div class="modal-actions">
        <button type="button" class="btn" @click="emit('cancel')">Atcelt</button>
        <button ref="confirmButton" type="button" class="btn btn-danger" @click="emit('confirm')">
          {{ confirmLabel }}
        </button>
      </div>
    </div>
  </div>
</template>
