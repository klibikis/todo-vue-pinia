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
  { value: 'all', label: 'Visi' },
  ...TASK_STATUSES.map((status) => ({ value: status, label: STATUS_LABELS[status] })),
]
</script>

<template>
  <div class="filter-bar">
    <input
      v-model="localQuery"
      class="search-input"
      type="search"
      placeholder="Meklēt uzdevumus…"
      aria-label="Meklēt uzdevumus"
    />
    <div class="status-filters" role="group" aria-label="Filtrēt pēc statusa">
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
