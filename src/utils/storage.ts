import { TASK_STATUSES, type Task } from '../types/task'

const STORAGE_KEY = 'kanban-lite.tasks'

const isTask = (value: unknown): value is Task => {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return (
    typeof record.id === 'string' &&
    typeof record.title === 'string' &&
    (record.description === undefined || typeof record.description === 'string') &&
    typeof record.status === 'string' &&
    (TASK_STATUSES as readonly string[]).includes(record.status) &&
    typeof record.createdAt === 'string' &&
    typeof record.updatedAt === 'string'
  )
}

export const loadTasks = (): Task[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isTask)
  } catch {
    return []
  }
}

export const saveTasks = (tasks: Task[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  } catch {
    // Storage can be unavailable (private mode, quota); the app keeps working in memory.
  }
}
