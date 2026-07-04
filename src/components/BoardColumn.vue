<script setup lang="ts">
import { ref } from 'vue'
import { STATUS_LABELS, type Task, type TaskStatus } from '../types/task'
import TaskCard from './TaskCard.vue'

defineProps<{ status: TaskStatus; tasks: Task[]; filtersActive: boolean }>()

const emit = defineEmits<{
  add: []
  edit: [task: Task]
  delete: [task: Task]
  dropTask: [id: string]
}>()

const isDragOver = ref(false)

const onDragLeave = (event: DragEvent): void => {
  const { currentTarget, relatedTarget } = event
  if (
    currentTarget instanceof HTMLElement &&
    relatedTarget instanceof Node &&
    currentTarget.contains(relatedTarget)
  ) {
    return
  }
  isDragOver.value = false
}

const onDrop = (event: DragEvent): void => {
  isDragOver.value = false
  const id = event.dataTransfer?.getData('text/plain')
  if (id) emit('dropTask', id)
}
</script>

<template>
  <section
    class="column"
    :class="{ 'drag-over': isDragOver }"
    @dragover.prevent="isDragOver = true"
    @dragleave="onDragLeave"
    @drop.prevent="onDrop"
  >
    <header class="column-header">
      <h2>{{ STATUS_LABELS[status] }}</h2>
      <span class="count">{{ tasks.length }}</span>
    </header>
    <TransitionGroup name="card" tag="div" class="column-body">
      <TaskCard
        v-for="task in tasks"
        :key="task.id"
        :task="task"
        @edit="emit('edit', task)"
        @delete="emit('delete', task)"
      />
    </TransitionGroup>
    <p v-if="tasks.length === 0" class="empty">{{ filtersActive ? 'Nav atbilstošu uzdevumu' : 'Nav uzdevumu' }}</p>
    <button class="btn btn-ghost add-btn" @click="emit('add')">+ Pievienot uzdevumu</button>
  </section>
</template>

<style scoped>
.column {
  background: var(--surface-2);
  border-radius: var(--radius);
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  min-height: 200px;
  border: 2px dashed transparent;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.column.drag-over {
  border-color: var(--primary);
  background: var(--primary-soft);
}

.column-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 0.25rem;
}

.column-header h2 {
  font-size: 0.95rem;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: var(--text-muted);
}

.count {
  background: var(--surface);
  border-radius: 999px;
  padding: 0.1rem 0.55rem;
  font-size: 0.8rem;
  color: var(--text-muted);
}

.column-body {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.column-body:empty {
  display: none;
}

.empty {
  text-align: center;
  color: var(--text-muted);
  font-size: 0.85rem;
  padding: 0.75rem 0;
}

.add-btn {
  margin-top: auto;
  opacity: 0;
  transition: opacity 0.15s ease;
}

.column:hover .add-btn,
.add-btn:focus-visible {
  opacity: 1;
}

@media (hover: none) {
  .add-btn {
    opacity: 1;
  }
}

.card-move,
.card-enter-active,
.card-leave-active {
  transition: all 0.2s ease;
}

.card-enter-from,
.card-leave-to {
  opacity: 0;
  transform: translateY(4px);
}
</style>
