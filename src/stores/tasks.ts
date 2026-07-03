import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import type { StatusFilter, Task, TaskStatus } from '../types/task'
import { loadTasks, saveTasks } from '../utils/storage'

export interface TaskDraft {
  title: string
  description?: string
  status: TaskStatus
}

export const useTaskStore = defineStore('tasks', () => {
  const tasks = ref<Task[]>(loadTasks())
  const searchQuery = ref('')
  const statusFilter = ref<StatusFilter>('all')

  // Persist only task data; filter state is deliberately session-only.
  watch(tasks, (value) => saveTasks(value), { deep: true })

  const visibleTasks = computed<Task[]>(() => {
    const query = searchQuery.value.trim().toLowerCase()
    return tasks.value.filter((task) => {
      if (statusFilter.value !== 'all' && task.status !== statusFilter.value) return false
      if (query === '') return true
      return (
        task.title.toLowerCase().includes(query) ||
        (task.description ?? '').toLowerCase().includes(query)
      )
    })
  })

  function tasksByStatus(status: TaskStatus): Task[] {
    return visibleTasks.value.filter((task) => task.status === status)
  }

  function addTask(draft: TaskDraft): void {
    const now = new Date().toISOString()
    tasks.value.push({
      id: crypto.randomUUID(),
      title: draft.title.trim(),
      description: draft.description?.trim() || undefined,
      status: draft.status,
      createdAt: now,
      updatedAt: now,
    })
  }

  function updateTask(id: string, draft: TaskDraft): void {
    const task = tasks.value.find((item) => item.id === id)
    if (!task) return
    task.title = draft.title.trim()
    task.description = draft.description?.trim() || undefined
    task.status = draft.status
    task.updatedAt = new Date().toISOString()
  }

  function moveTask(id: string, status: TaskStatus): void {
    const task = tasks.value.find((item) => item.id === id)
    if (!task || task.status === status) return
    task.status = status
    task.updatedAt = new Date().toISOString()
  }

  function deleteTask(id: string): void {
    tasks.value = tasks.value.filter((item) => item.id !== id)
  }

  return {
    tasks,
    searchQuery,
    statusFilter,
    visibleTasks,
    tasksByStatus,
    addTask,
    updateTask,
    moveTask,
    deleteTask,
  }
})
