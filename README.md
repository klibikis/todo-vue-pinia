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

**Persistence via a deep watcher in the store, with `localStorage` access isolated in `src/utils/storage.ts`.** The store watches only the `tasks` array (filter state is deliberately session-only) and saves on every change. Loading goes through a validating parser: every record is type-checked at runtime, and malformed or corrupt data degrades to an empty board instead of crashing the app. No component touches `localStorage` directly.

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
