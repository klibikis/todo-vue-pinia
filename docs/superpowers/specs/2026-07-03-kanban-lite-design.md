# Kanban Lite — Design

**Date:** 2026-07-03
**Status:** Approved

## Purpose

A small task-management app (Kanban-style board) built as a hiring homework assignment. Evaluated on code structure, Pinia state management, TypeScript quality, and UX.

## Requirements

- Three columns: Todo, In Progress, Done
- Task fields: `id` (unique), `title` (required), `description` (optional), `status`, `createdAt`, `updatedAt`
- Create, edit, move between columns, delete with confirmation
- Filter by text (title or description) and by status
- Persist to localStorage; reload on app start
- Vue 3 Composition API, Pinia, TypeScript with no `any`
- Runs with `npm install && npm run dev`
- README documenting architecture decisions
- UI, code, and docs in English
- No unit tests (explicitly descoped by the author)

## Stack

Vite + Vue 3 (`<script setup lang="ts">`) + Pinia + TypeScript strict mode. No runtime dependencies beyond `vue` and `pinia`. Hand-written scoped CSS with CSS custom properties for theming — no CSS framework or component library.

## Data Model

`src/types/task.ts`:

```ts
type TaskStatus = 'todo' | 'in-progress' | 'done'

interface Task {
  id: string          // crypto.randomUUID()
  title: string
  description?: string
  status: TaskStatus
  createdAt: string   // ISO 8601 — JSON-safe for localStorage
  updatedAt: string
}
```

## State Management

Single Pinia store, `src/stores/tasks.ts` — one entity domain, so all task logic lives in one reviewable place. Split stores or a composables layer were considered and rejected as over-engineering for this size.

- **State:** `tasks: Task[]`, `searchQuery: string`, `statusFilter: TaskStatus | 'all'`
- **Actions:** `addTask`, `updateTask`, `moveTask`, `deleteTask` — every mutation refreshes `updatedAt`
- **Getters:** `visibleTasks` applies case-insensitive text search over title + description, then the status filter; per-column lists derive from it

## Persistence

- Load from localStorage on store initialization through a validating parser: malformed or missing data falls back to an empty board, never crashes
- Save on every task change via a deep watcher on the `tasks` array inside the store (`$subscribe` was considered but would also fire on filter-state changes, which are deliberately session-only)
- All storage access isolated in `src/utils/storage.ts`

## Components

| Component | Responsibility |
|---|---|
| `App.vue` | Layout shell, header with filter bar |
| `FilterBar.vue` | Debounced search input + status filter |
| `BoardColumn.vue` (×3) | Receives status + tasks; drop target; task count; empty state |
| `TaskCard.vue` | Draggable card; edit/delete buttons; relative timestamps |
| `TaskFormModal.vue` | Shared create/edit form; inline required-title validation |
| `ConfirmDialog.vue` | Custom delete confirmation (not native `confirm()`) |

## Move UX

Native HTML5 drag-and-drop — `draggable` cards, `dragover`/`drop` handlers on columns, task id carried in `dataTransfer` — with visual drop-zone highlighting. Accessible/touch fallback: a status selector in the edit form. No drag-and-drop library.

## UX Details

- Modals close on Esc; focus is managed on open/close
- Empty-board and no-results states
- Subtle transitions when cards move
- Columns remain rendered when filters exclude all their tasks, so the board shape stays stable

## Error Handling

- Title validation inline in the form (submit blocked until non-empty)
- Corrupt localStorage data → validating parser discards it and starts with an empty board
- No backend, so no network error surface

## README

Setup commands; architecture decisions (single-store rationale, persistence strategy, native drag-and-drop choice, type-safety notes); project structure overview.
