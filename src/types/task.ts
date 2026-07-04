export const TASK_STATUSES = ['todo', 'in-progress', 'done'] as const

export type TaskStatus = (typeof TASK_STATUSES)[number]

export type StatusFilter = TaskStatus | 'all'

export interface Task {
  id: string
  title: string
  description?: string
  status: TaskStatus
  createdAt: string
  updatedAt: string
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'Darāmie',
  'in-progress': 'Procesā',
  done: 'Pabeigtie',
}
