<script setup lang="ts">
import { computed } from 'vue'
import type { Task } from '../types/task'
import { formatRelativeTime } from '../utils/time'

const props = defineProps<{ task: Task }>()

const emit = defineEmits<{
  edit: []
  delete: []
}>()

const timestamp = computed(() => {
  const { createdAt, updatedAt } = props.task
  return updatedAt === createdAt
    ? `Izveidots ${formatRelativeTime(createdAt)}`
    : `Atjaunināts ${formatRelativeTime(updatedAt)}`
})

const onDragStart = (event: DragEvent): void => {
  if (!event.dataTransfer) return
  event.dataTransfer.setData('text/plain', props.task.id)
  event.dataTransfer.effectAllowed = 'move'
}
</script>

<template>
  <article
    class="task-card"
    draggable="true"
    @dragstart="onDragStart"
    @dblclick="emit('edit')"
  >
    <div class="task-card-top">
      <h3 class="task-title">{{ task.title }}</h3>
      <div class="task-actions" @dblclick.stop>
        <button class="icon-btn" aria-label="Rediģēt uzdevumu" @click="emit('edit')">✎</button>
        <button class="icon-btn danger" aria-label="Dzēst uzdevumu" @click="emit('delete')">✕</button>
      </div>
    </div>
    <p v-if="task.description" class="task-description">{{ task.description }}</p>
    <time class="task-time" :datetime="task.updatedAt">{{ timestamp }}</time>
  </article>
</template>

<style scoped>
.task-card {
  background: var(--surface);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  cursor: grab;
}

.task-card:active {
  cursor: grabbing;
}

.task-card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.5rem;
}

.task-title {
  font-size: 0.95rem;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.task-actions {
  display: flex;
  gap: 0.2rem;
  flex-shrink: 0;
}

.task-description {
  font-size: 0.85rem;
  color: var(--text-muted);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.task-time {
  font-size: 0.75rem;
  color: var(--text-muted);
}
</style>
