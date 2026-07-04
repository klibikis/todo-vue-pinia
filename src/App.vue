<script setup lang="ts">
import { computed, ref } from 'vue'
import { useTaskStore, type TaskDraft } from './stores/tasks'
import { TASK_STATUSES, type Task, type TaskStatus } from './types/task'
import FilterBar from './components/FilterBar.vue'
import BoardColumn from './components/BoardColumn.vue'
import TaskFormModal from './components/TaskFormModal.vue'
import ConfirmDialog from './components/ConfirmDialog.vue'

const store = useTaskStore()

const formOpen = ref(false)
const editingTask = ref<Task | null>(null)
const newTaskStatus = ref<TaskStatus>('todo')
const deletingTask = ref<Task | null>(null)

const filtersActive = computed(
  () => store.searchQuery.trim() !== '' || store.statusFilter !== 'all',
)

const openCreate = (status: TaskStatus = 'todo'): void => {
  editingTask.value = null
  newTaskStatus.value = status
  formOpen.value = true
}

const openEdit = (task: Task): void => {
  editingTask.value = task
  formOpen.value = true
}

const handleSubmit = (draft: TaskDraft): void => {
  if (editingTask.value) {
    store.updateTask(editingTask.value.id, draft)
  } else {
    store.addTask(draft)
  }
  formOpen.value = false
}

const confirmDelete = (): void => {
  if (deletingTask.value) store.deleteTask(deletingTask.value.id)
  deletingTask.value = null
}
</script>

<template>
  <div class="app">
    <header class="app-header">
      <h1>Uzdevumu dēlis</h1>
      <button class="btn btn-primary" @click="openCreate()">+ Jauns uzdevums</button>
    </header>
    <FilterBar />
    <main class="board">
      <BoardColumn
        v-for="status in TASK_STATUSES"
        :key="status"
        :status="status"
        :tasks="store.tasksByStatus(status)"
        :filters-active="filtersActive"
        @add="openCreate(status)"
        @edit="openEdit"
        @delete="(task) => (deletingTask = task)"
        @drop-task="(id) => store.moveTask(id, status)"
      />
    </main>
    <TaskFormModal
      v-if="formOpen"
      :task="editingTask"
      :initial-status="newTaskStatus"
      @submit="handleSubmit"
      @close="formOpen = false"
    />
    <ConfirmDialog
      v-if="deletingTask"
      :title='`Vai dzēst "${deletingTask.title}"?`'
      message="Šo darbību nevar atsaukt."
      confirm-label="Dzēst"
      @confirm="confirmDelete"
      @cancel="deletingTask = null"
    />
  </div>
</template>

<style scoped>
.app {
  max-width: 1100px;
  margin: 0 auto;
  padding: 1.5rem 1rem 3rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.app-header h1 {
  font-size: 1.4rem;
}

.board {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  align-items: start;
}

@media (max-width: 800px) {
  .board {
    grid-template-columns: 1fr;
  }
}
</style>
