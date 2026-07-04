<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import type { TaskDraft } from '../stores/tasks'
import { STATUS_LABELS, TASK_STATUSES, type Task, type TaskStatus } from '../types/task'

const props = defineProps<{ task: Task | null; initialStatus: TaskStatus }>()

const emit = defineEmits<{
  submit: [draft: TaskDraft]
  close: []
}>()

const title = ref(props.task?.title ?? '')
const description = ref(props.task?.description ?? '')
const status = ref<TaskStatus>(props.task?.status ?? props.initialStatus)
const showError = ref(false)
const titleInput = useTemplateRef<HTMLInputElement>('titleInput')
let previouslyFocused: Element | null = null

const onKeydown = (event: KeyboardEvent): void => {
  if (event.key === 'Escape') emit('close')
}

onMounted(() => {
  previouslyFocused = document.activeElement
  document.addEventListener('keydown', onKeydown)
  titleInput.value?.focus()
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
    previouslyFocused.focus()
  }
})

const submit = (): void => {
  if (title.value.trim() === '') {
    showError.value = true
    titleInput.value?.focus()
    return
  }
  emit('submit', {
    title: title.value,
    description: description.value || undefined,
    status: status.value,
  })
}
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('close')">
    <div class="modal" role="dialog" aria-modal="true" :aria-label="task ? 'Rediģēt uzdevumu' : 'Jauns uzdevums'">
      <h2>{{ task ? 'Rediģēt uzdevumu' : 'Jauns uzdevums' }}</h2>
      <form @submit.prevent="submit">
        <label class="field">
          <span>Nosaukums <span class="required">*</span></span>
          <input ref="titleInput" v-model="title" type="text" placeholder="Kas jāizdara?" />
          <span v-if="showError && title.trim() === ''" class="error">Nosaukums ir obligāts.</span>
        </label>
        <label class="field">
          <span>Apraksts</span>
          <textarea v-model="description" rows="3" placeholder="Neobligātas detaļas…"></textarea>
        </label>
        <label class="field">
          <span>Statuss</span>
          <select v-model="status">
            <option v-for="option in TASK_STATUSES" :key="option" :value="option">
              {{ STATUS_LABELS[option] }}
            </option>
          </select>
        </label>
        <div class="modal-actions">
          <button type="button" class="btn" @click="emit('close')">Atcelt</button>
          <button type="submit" class="btn btn-primary">{{ task ? 'Saglabāt' : 'Izveidot' }}</button>
        </div>
      </form>
    </div>
  </div>
</template>
