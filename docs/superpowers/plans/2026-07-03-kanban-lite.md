# Kanban Lite Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Kanban task board (Todo / In Progress / Done) with full CRUD, filtering, and localStorage persistence as a hiring homework deliverable.

**Architecture:** Single Pinia setup-store owns tasks + filter state and persists tasks to localStorage via a deep watcher. Presentational components (`BoardColumn`, `TaskCard`, `FilterBar`, modals) communicate through typed props/emits; `App.vue` orchestrates modal state and wires store actions.

**Tech Stack:** Vite, Vue 3 (`<script setup lang="ts">`), Pinia, TypeScript strict. No other runtime dependencies.

## Global Constraints

- TypeScript strict mode; the token `any` must not appear in source code.
- Runtime dependencies limited to exactly `vue` and `pinia`.
- All UI copy, code identifiers, comments, and docs in English.
- Column labels exactly: `Todo`, `In Progress`, `Done`.
- Must run with `npm install` then `npm run dev`.
- **No automated tests** (descoped by project owner). Every task gates on `npm run build` (runs `vue-tsc --noEmit` strict typecheck) instead; Task 6 adds a full manual verification checklist.
- Working directory for all commands: `/Users/klibikis/Desktop/hw`.

## File Structure

```
index.html
package.json
vite.config.ts
tsconfig.json
.gitignore
src/
  main.ts                     # app bootstrap (Vue + Pinia)
  App.vue                     # layout shell, modal orchestration
  vite-env.d.ts
  assets/main.css             # design tokens + shared UI classes (buttons, modal, fields)
  types/task.ts               # Task, TaskStatus, StatusFilter, status constants/labels
  utils/storage.ts            # localStorage load/save with validating parser
  utils/time.ts               # relative-time formatting
  stores/tasks.ts             # single Pinia store: state, actions, getters, persistence
  components/
    FilterBar.vue             # debounced search + status filter chips
    BoardColumn.vue           # column: header, count, drop target, empty state
    TaskCard.vue              # draggable card with edit/delete
    TaskFormModal.vue         # shared create/edit form
    ConfirmDialog.vue         # delete confirmation
```

---

### Task 1: Project scaffold

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `.gitignore`, `index.html`, `src/main.ts`, `src/vite-env.d.ts`, `src/App.vue` (placeholder), `src/assets/main.css`

**Interfaces:**
- Consumes: nothing
- Produces: a building, running Vite + Vue + Pinia + TS project; global CSS classes `btn`, `btn-primary`, `btn-danger`, `btn-ghost`, `icon-btn`, `modal-backdrop`, `modal`, `modal-small`, `modal-actions`, `field`, `required`, `error`, `dialog-message` used by later tasks.

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "kanban-lite",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc --noEmit && vite build",
    "preview": "vite preview"
  }
}
```

- [ ] **Step 2: Install dependencies (current versions)**

Run: `npm install vue pinia && npm install -D vite @vitejs/plugin-vue typescript vue-tsc`
Expected: both commands exit 0; `package.json` gains `dependencies` (vue, pinia) and `devDependencies` (vite, @vitejs/plugin-vue, typescript, vue-tsc).

- [ ] **Step 3: Create config and entry files**

`vite.config.ts`:
```ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
})
```

`tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "jsx": "preserve",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "verbatimModuleSyntax": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "noEmit": true
  },
  "include": ["src/**/*.ts", "src/**/*.vue", "vite.config.ts"]
}
```

`.gitignore` (replace the existing file):
```
node_modules
dist
*.local
.DS_Store
.idea
```

`index.html`:
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Kanban Lite</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

`src/vite-env.d.ts`:
```ts
/// <reference types="vite/client" />
```

`src/main.ts`:
```ts
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import './assets/main.css'

createApp(App).use(createPinia()).mount('#app')
```

`src/App.vue` (placeholder, replaced in Task 6):
```vue
<script setup lang="ts"></script>

<template>
  <main>Kanban Lite</main>
</template>
```

- [ ] **Step 4: Create `src/assets/main.css` (design tokens + shared UI classes)**

```css
:root {
  --bg: #f4f5f7;
  --surface: #ffffff;
  --surface-2: #eef0f3;
  --border: #dcdfe4;
  --text: #1f2328;
  --text-muted: #6b7280;
  --primary: #3b6ef6;
  --primary-hover: #2f5ce0;
  --primary-soft: #e8eefc;
  --danger: #d64545;
  --danger-hover: #c03535;
  --radius: 8px;
  --shadow: 0 1px 3px rgb(0 0 0 / 0.08), 0 4px 12px rgb(0 0 0 / 0.05);
  --shadow-lg: 0 8px 30px rgb(0 0 0 / 0.18);
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.5;
}

h1,
h2,
h3,
p {
  margin: 0;
}

button {
  font: inherit;
  cursor: pointer;
}

input,
textarea,
select {
  font: inherit;
}

.btn {
  padding: 0.5rem 0.9rem;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--text);
  transition: background 0.15s ease, border-color 0.15s ease;
}

.btn:hover {
  background: var(--surface-2);
}

.btn:focus-visible,
.icon-btn:focus-visible,
.chip:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}

.btn-primary {
  background: var(--primary);
  border-color: var(--primary);
  color: #fff;
}

.btn-primary:hover {
  background: var(--primary-hover);
}

.btn-danger {
  background: var(--danger);
  border-color: var(--danger);
  color: #fff;
}

.btn-danger:hover {
  background: var(--danger-hover);
}

.btn-ghost {
  border-color: transparent;
  background: transparent;
  color: var(--text-muted);
}

.btn-ghost:hover {
  background: var(--surface-2);
  color: var(--text);
}

.icon-btn {
  border: none;
  background: transparent;
  color: var(--text-muted);
  border-radius: 4px;
  padding: 0.15rem 0.35rem;
  line-height: 1;
}

.icon-btn:hover {
  background: var(--surface-2);
  color: var(--text);
}

.icon-btn.danger:hover {
  color: var(--danger);
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgb(0 0 0 / 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  z-index: 10;
}

.modal {
  background: var(--surface);
  border-radius: var(--radius);
  box-shadow: var(--shadow-lg);
  padding: 1.5rem;
  width: 100%;
  max-width: 420px;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.modal-small {
  max-width: 360px;
}

.modal form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-size: 0.9rem;
}

.field input,
.field textarea,
.field select {
  padding: 0.5rem 0.65rem;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--text);
}

.field input:focus,
.field textarea:focus,
.field select:focus {
  outline: 2px solid var(--primary);
  outline-offset: -1px;
}

.field textarea {
  resize: vertical;
}

.required {
  color: var(--danger);
}

.error {
  color: var(--danger);
  font-size: 0.8rem;
}

.dialog-message {
  color: var(--text-muted);
}
```

- [ ] **Step 5: Verify build and dev server**

Run: `npm run build`
Expected: exits 0, `dist/` produced, no type errors.

Run: `npm run dev` (background), then `curl -s http://localhost:5173 | grep -o "<title>Kanban Lite</title>"`
Expected: `<title>Kanban Lite</title>`. Stop the dev server afterwards.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: scaffold Vite + Vue 3 + Pinia + TypeScript project"
```

---

### Task 2: Domain types and utilities

**Files:**
- Create: `src/types/task.ts`, `src/utils/storage.ts`, `src/utils/time.ts`

**Interfaces:**
- Consumes: nothing
- Produces:
  - `TASK_STATUSES: readonly ['todo', 'in-progress', 'done']`, `type TaskStatus`, `type StatusFilter = TaskStatus | 'all'`, `interface Task { id: string; title: string; description?: string; status: TaskStatus; createdAt: string; updatedAt: string }`, `STATUS_LABELS: Record<TaskStatus, string>`
  - `loadTasks(): Task[]`, `saveTasks(tasks: Task[]): void`
  - `formatRelativeTime(isoDate: string): string`

- [ ] **Step 1: Create `src/types/task.ts`**

```ts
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
  todo: 'Todo',
  'in-progress': 'In Progress',
  done: 'Done',
}
```

- [ ] **Step 2: Create `src/utils/storage.ts`**

```ts
import { TASK_STATUSES, type Task } from '../types/task'

const STORAGE_KEY = 'kanban-lite.tasks'

function isTask(value: unknown): value is Task {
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

export function loadTasks(): Task[] {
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

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  } catch {
    // Storage can be unavailable (private mode, quota); the app keeps working in memory.
  }
}
```

- [ ] **Step 3: Create `src/utils/time.ts`**

```ts
const DIVISIONS: { amount: number; unit: Intl.RelativeTimeFormatUnit }[] = [
  { amount: 60, unit: 'seconds' },
  { amount: 60, unit: 'minutes' },
  { amount: 24, unit: 'hours' },
  { amount: 7, unit: 'days' },
  { amount: 4.34524, unit: 'weeks' },
  { amount: 12, unit: 'months' },
  { amount: Number.POSITIVE_INFINITY, unit: 'years' },
]

const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

export function formatRelativeTime(isoDate: string): string {
  let duration = (new Date(isoDate).getTime() - Date.now()) / 1000
  for (const division of DIVISIONS) {
    if (Math.abs(duration) < division.amount) {
      return formatter.format(Math.round(duration), division.unit)
    }
    duration /= division.amount
  }
  return ''
}
```

- [ ] **Step 4: Verify typecheck**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 5: Commit**

```bash
git add src/types src/utils
git commit -m "feat: add task domain types, localStorage utils, relative time formatting"
```

---

### Task 3: Pinia task store with persistence

**Files:**
- Create: `src/stores/tasks.ts`

**Interfaces:**
- Consumes: `Task`, `TaskStatus`, `StatusFilter` from `../types/task`; `loadTasks`, `saveTasks` from `../utils/storage`
- Produces: `useTaskStore` (Pinia setup store) exposing `tasks`, `searchQuery: string`, `statusFilter: StatusFilter`, `visibleTasks`, `tasksByStatus(status: TaskStatus): Task[]`, `addTask(draft: TaskDraft): void`, `updateTask(id: string, draft: TaskDraft): void`, `moveTask(id: string, status: TaskStatus): void`, `deleteTask(id: string): void`; exported `interface TaskDraft { title: string; description?: string; status: TaskStatus }`

- [ ] **Step 1: Create `src/stores/tasks.ts`**

```ts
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
```

- [ ] **Step 2: Verify typecheck**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 3: Commit**

```bash
git add src/stores
git commit -m "feat: add Pinia task store with filtering and localStorage persistence"
```

---

### Task 4: TaskCard and BoardColumn components

**Files:**
- Create: `src/components/TaskCard.vue`, `src/components/BoardColumn.vue`

**Interfaces:**
- Consumes: `Task`, `TaskStatus`, `STATUS_LABELS` from `../types/task`; `formatRelativeTime` from `../utils/time`
- Produces:
  - `TaskCard` — props `{ task: Task }`, emits `edit: []`, `delete: []`; sets task id into `dataTransfer` as `text/plain` on dragstart
  - `BoardColumn` — props `{ status: TaskStatus; tasks: Task[] }`, emits `add: []`, `edit: [task: Task]`, `delete: [task: Task]`, `dropTask: [id: string]`

- [ ] **Step 1: Create `src/components/TaskCard.vue`**

```vue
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
    ? `Created ${formatRelativeTime(createdAt)}`
    : `Updated ${formatRelativeTime(updatedAt)}`
})

function onDragStart(event: DragEvent): void {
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
      <div class="task-actions">
        <button class="icon-btn" aria-label="Edit task" @click="emit('edit')">✎</button>
        <button class="icon-btn danger" aria-label="Delete task" @click="emit('delete')">✕</button>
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
```

- [ ] **Step 2: Create `src/components/BoardColumn.vue`**

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { STATUS_LABELS, type Task, type TaskStatus } from '../types/task'
import TaskCard from './TaskCard.vue'

defineProps<{ status: TaskStatus; tasks: Task[] }>()

const emit = defineEmits<{
  add: []
  edit: [task: Task]
  delete: [task: Task]
  dropTask: [id: string]
}>()

const isDragOver = ref(false)

function onDragLeave(event: DragEvent): void {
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

function onDrop(event: DragEvent): void {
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
    <p v-if="tasks.length === 0" class="empty">No tasks</p>
    <button class="btn btn-ghost add-btn" @click="emit('add')">+ Add task</button>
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
```

- [ ] **Step 3: Verify typecheck**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 4: Commit**

```bash
git add src/components/TaskCard.vue src/components/BoardColumn.vue
git commit -m "feat: add TaskCard and BoardColumn components with native drag and drop"
```

---

### Task 5: TaskFormModal and ConfirmDialog components

**Files:**
- Create: `src/components/TaskFormModal.vue`, `src/components/ConfirmDialog.vue`

**Interfaces:**
- Consumes: `TaskDraft` from `../stores/tasks`; `Task`, `TaskStatus`, `TASK_STATUSES`, `STATUS_LABELS` from `../types/task`; shared modal/field CSS classes from Task 1
- Produces:
  - `TaskFormModal` — props `{ task: Task | null; initialStatus: TaskStatus }` (null task = create mode), emits `submit: [draft: TaskDraft]`, `close: []`; blocks submit on empty title; Esc closes; autofocuses title
  - `ConfirmDialog` — props `{ title: string; message: string; confirmLabel: string }`, emits `confirm: []`, `cancel: []`; Esc cancels; autofocuses confirm button

- [ ] **Step 1: Create `src/components/TaskFormModal.vue`**

```vue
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

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') emit('close')
}

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
  titleInput.value?.focus()
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
})

function submit(): void {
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
    <div class="modal" role="dialog" aria-modal="true" :aria-label="task ? 'Edit task' : 'New task'">
      <h2>{{ task ? 'Edit task' : 'New task' }}</h2>
      <form @submit.prevent="submit">
        <label class="field">
          <span>Title <span class="required">*</span></span>
          <input ref="titleInput" v-model="title" type="text" placeholder="What needs to be done?" />
          <span v-if="showError && title.trim() === ''" class="error">Title is required.</span>
        </label>
        <label class="field">
          <span>Description</span>
          <textarea v-model="description" rows="3" placeholder="Optional details…"></textarea>
        </label>
        <label class="field">
          <span>Status</span>
          <select v-model="status">
            <option v-for="option in TASK_STATUSES" :key="option" :value="option">
              {{ STATUS_LABELS[option] }}
            </option>
          </select>
        </label>
        <div class="modal-actions">
          <button type="button" class="btn" @click="emit('close')">Cancel</button>
          <button type="submit" class="btn btn-primary">{{ task ? 'Save' : 'Create' }}</button>
        </div>
      </form>
    </div>
  </div>
</template>
```

- [ ] **Step 2: Create `src/components/ConfirmDialog.vue`**

```vue
<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue'

defineProps<{ title: string; message: string; confirmLabel: string }>()

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const confirmButton = useTemplateRef<HTMLButtonElement>('confirmButton')

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') emit('cancel')
}

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
  confirmButton.value?.focus()
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('cancel')">
    <div class="modal modal-small" role="alertdialog" aria-modal="true" :aria-label="title">
      <h2>{{ title }}</h2>
      <p class="dialog-message">{{ message }}</p>
      <div class="modal-actions">
        <button type="button" class="btn" @click="emit('cancel')">Cancel</button>
        <button ref="confirmButton" type="button" class="btn btn-danger" @click="emit('confirm')">
          {{ confirmLabel }}
        </button>
      </div>
    </div>
  </div>
</template>
```

- [ ] **Step 3: Verify typecheck**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 4: Commit**

```bash
git add src/components/TaskFormModal.vue src/components/ConfirmDialog.vue
git commit -m "feat: add task form modal and delete confirmation dialog"
```

---

### Task 6: FilterBar, App shell, and full wiring

**Files:**
- Create: `src/components/FilterBar.vue`
- Modify: `src/App.vue` (replace placeholder entirely)

**Interfaces:**
- Consumes: `useTaskStore`, `TaskDraft`; `TASK_STATUSES`, `STATUS_LABELS`, `Task`, `TaskStatus`, `StatusFilter`; `BoardColumn`, `TaskCard` (via BoardColumn), `TaskFormModal`, `ConfirmDialog`
- Produces: the complete working application

- [ ] **Step 1: Create `src/components/FilterBar.vue`**

```vue
<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { useTaskStore } from '../stores/tasks'
import { STATUS_LABELS, TASK_STATUSES, type StatusFilter } from '../types/task'

const store = useTaskStore()

const localQuery = ref(store.searchQuery)
let debounceTimer: ReturnType<typeof setTimeout> | undefined

watch(localQuery, (value) => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    store.searchQuery = value
  }, 200)
})

onBeforeUnmount(() => clearTimeout(debounceTimer))

const filterOptions: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  ...TASK_STATUSES.map((status) => ({ value: status, label: STATUS_LABELS[status] })),
]
</script>

<template>
  <div class="filter-bar">
    <input
      v-model="localQuery"
      class="search-input"
      type="search"
      placeholder="Search tasks…"
      aria-label="Search tasks"
    />
    <div class="status-filters" role="group" aria-label="Filter by status">
      <button
        v-for="option in filterOptions"
        :key="option.value"
        class="chip"
        :class="{ active: store.statusFilter === option.value }"
        @click="store.statusFilter = option.value"
      >
        {{ option.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
}

.search-input {
  flex: 1;
  min-width: 220px;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--text);
}

.search-input:focus {
  outline: 2px solid var(--primary);
  outline-offset: -1px;
}

.status-filters {
  display: flex;
  gap: 0.4rem;
}

.chip {
  padding: 0.35rem 0.8rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
  color: var(--text-muted);
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.chip:hover {
  color: var(--text);
}

.chip.active {
  background: var(--primary);
  border-color: var(--primary);
  color: #fff;
}
</style>
```

- [ ] **Step 2: Replace `src/App.vue`**

```vue
<script setup lang="ts">
import { ref } from 'vue'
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

function openCreate(status: TaskStatus = 'todo'): void {
  editingTask.value = null
  newTaskStatus.value = status
  formOpen.value = true
}

function openEdit(task: Task): void {
  editingTask.value = task
  formOpen.value = true
}

function handleSubmit(draft: TaskDraft): void {
  if (editingTask.value) {
    store.updateTask(editingTask.value.id, draft)
  } else {
    store.addTask(draft)
  }
  formOpen.value = false
}

function confirmDelete(): void {
  if (deletingTask.value) store.deleteTask(deletingTask.value.id)
  deletingTask.value = null
}
</script>

<template>
  <div class="app">
    <header class="app-header">
      <h1>Kanban Lite</h1>
      <button class="btn btn-primary" @click="openCreate()">+ New task</button>
    </header>
    <FilterBar />
    <main class="board">
      <BoardColumn
        v-for="status in TASK_STATUSES"
        :key="status"
        :status="status"
        :tasks="store.tasksByStatus(status)"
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
      :title="`Delete “${deletingTask.title}”?`"
      message="This action cannot be undone."
      confirm-label="Delete"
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
```

- [ ] **Step 3: Verify typecheck and build**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 4: Manual verification checklist (dev server + browser)**

Run: `npm run dev`, open `http://localhost:5173`, verify each:

1. Board shows three columns labeled Todo / In Progress / Done, each with a count and "No tasks" empty state.
2. "+ New task" opens the modal with title focused; submitting empty title shows "Title is required." and does not close.
3. Creating a task with title + description shows the card in Todo with "Created now"-style timestamp; column count updates.
4. "+ Add task" at a column's bottom opens the modal pre-set to that column's status.
5. Edit (✎ or double-click) pre-fills fields; saving updates the card and timestamp switches to "Updated …".
6. Changing status in the edit form moves the card between columns (accessible fallback for drag-and-drop).
7. Dragging a card over a column highlights it; dropping moves the card; dropping on its own column is a no-op.
8. Delete (✕) opens the confirmation dialog; Cancel keeps the task; Delete removes it; Esc cancels.
9. Esc and backdrop click close both modals.
10. Search matches title and description case-insensitively (debounced); non-matching board shows empty columns, board shape stable.
11. Status filter chips (All / Todo / In Progress / Done) hide tasks in other columns; columns stay rendered.
12. Reload page — tasks persist (localStorage).
13. In DevTools run `localStorage.setItem('kanban-lite.tasks', '{bad json')`, reload — app starts with an empty board, no crash.
14. Narrow the window below 800px — columns stack vertically.

Expected: all 14 pass. Stop the dev server afterwards.

- [ ] **Step 5: Commit**

```bash
git add src/components/FilterBar.vue src/App.vue
git commit -m "feat: wire full board UI with filtering, modals, and drag and drop"
```

---

### Task 7: README

**Files:**
- Create: `README.md`

**Interfaces:**
- Consumes: the finished app
- Produces: submission-ready documentation of setup and architecture decisions

- [ ] **Step 1: Create `README.md`**

````markdown
# Kanban Lite

A small task-management board (Todo / In Progress / Done) built with Vue 3, Pinia, and TypeScript.

## Getting Started

```bash
npm install
npm run dev
```

Then open the printed local URL (default `http://localhost:5173`).

Other scripts: `npm run build` (strict typecheck + production build), `npm run preview`.

## Features

- Create, edit, and delete tasks (deletion asks for confirmation)
- Move tasks between columns via drag-and-drop, or via the status field in the edit form (keyboard/touch-friendly fallback)
- Filter tasks by text (title or description, debounced) and by status
- Tasks persist in `localStorage` and are restored on reload

## Architecture Decisions

**Single Pinia store** (`src/stores/tasks.ts`). The domain has one entity, so all task state, actions, and derived data live in one store. Splitting into multiple stores or a composables layer would scatter closely related logic without any payoff at this size. The store is written in the setup-store style so it reads like ordinary Composition API code.

**Filtering as derived state.** Components never filter tasks themselves; the store exposes a `visibleTasks` getter (text + status filters applied) and `tasksByStatus(status)` for the columns. There is a single source of truth for "what is visible", so the card counts, columns, and any future consumers can never disagree.

**Persistence via a deep watcher, isolated in `src/utils/storage.ts`.** The store watches only the `tasks` array (filter state is deliberately session-only) and saves on every change. Loading goes through a validating parser: every record is type-checked at runtime, and malformed or corrupt data degrades to an empty board instead of crashing the app. No component touches `localStorage` directly.

**Native HTML5 drag-and-drop, no library.** The requirement is simple — move a card between three columns — so `draggable`, `dragover`, and `drop` with the task id in `dataTransfer` cover it without a dependency. Since native drag-and-drop is mouse-only, the edit form's status selector provides an accessible alternative.

**Type safety without `any`.** `TaskStatus` derives from a single `TASK_STATUSES` const tuple, so statuses, labels, columns, and runtime validation all flow from one definition. Data crossing the `localStorage` boundary enters as `unknown` and is narrowed with a type guard. Component contracts use typed `defineProps`/`defineEmits`.

**Timestamps as ISO strings.** `createdAt`/`updatedAt` are stored as ISO 8601 strings rather than `Date` objects so they serialize to JSON losslessly; formatting to relative time ("5 minutes ago") happens at render time.

## Project Structure

```
src/
  types/task.ts        # domain model: Task, TaskStatus, status labels
  utils/storage.ts     # localStorage load/save with runtime validation
  utils/time.ts        # relative-time formatting
  stores/tasks.ts      # Pinia store: state, actions, derived filtering, persistence
  components/          # FilterBar, BoardColumn, TaskCard, TaskFormModal, ConfirmDialog
  App.vue              # layout + modal orchestration
```

## Deliberate Scope Decisions

- No automated tests (descoped for this assignment)
- No ordering within a column (tasks keep insertion order); the spec only requires moving between columns
- Filter state resets on reload by design; persisted state is the task data itself
````

- [ ] **Step 2: Verify the app still builds**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "docs: add README with setup and architecture decisions"
```
