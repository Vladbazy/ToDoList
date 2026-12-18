<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import TaskDialog from './components/TaskDialog.vue';
import TaskList from './components/TaskList.vue';
import TaskSearch from './components/TaskSearch.vue';

const storageKey = 'todo-tasks';
const tasks = ref(readTasks());
const search = ref('');
const dialog = ref(null);
const addButton = ref(null);
const taskList = ref(null);
let dialogOpener;

const query = computed(() => search.value.trim().toLocaleLowerCase('ru'));
const visibleTasks = computed(() => tasks.value
  .filter(task => task.title.toLocaleLowerCase('ru').includes(query.value))
  .sort((first, second) => Number(first.done) - Number(second.done)));

watch(tasks, currentTasks => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(currentTasks));
  } catch {
    // The current list remains usable when storage is unavailable.
  }
}, { deep: true });

function readTasks() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (!Array.isArray(stored)) return [];

    const ids = new Set();
    return stored.filter(task => {
      if (!task || typeof task.id !== 'string' || !task.id || ids.has(task.id) ||
          typeof task.title !== 'string' || !task.title.trim() || typeof task.done !== 'boolean') {
        return false;
      }
      ids.add(task.id);
      return true;
    }).map(({ id, title, done }) => ({ id, title, done }));
  } catch {
    return [];
  }
}

function openDialog(opener, task) {
  dialogOpener = opener;
  dialog.value = { id: task?.id ?? null, title: task?.title ?? '' };
}

async function closeDialog() {
  const opener = dialogOpener;
  dialog.value = null;
  dialogOpener = null;
  await nextTick();
  (opener?.isConnected ? opener : addButton.value).focus();
}

function saveTask(title) {
  const task = tasks.value.find(task => task.id === dialog.value.id);
  if (task) {
    task.title = title;
    return;
  }

  const id = crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)),
    byte => byte.toString(16).padStart(2, '0')).join('');
  tasks.value.push({ id, title, done: false });
}

async function toggleTask(id, checkbox) {
  tasks.value.find(task => task.id === id).done = checkbox.checked;
  await nextTick();
  checkbox.focus();
}

async function removeTask(id) {
  const index = visibleTasks.value.findIndex(task => task.id === id);
  tasks.value = tasks.value.filter(task => task.id !== id);
  await nextTick();

  const neighborIndex = Math.min(index, visibleTasks.value.length - 1);
  if (neighborIndex >= 0) {
    taskList.value.focusCheckbox(neighborIndex);
  } else {
    addButton.value.focus();
  }
}
</script>

<template>
  <main class="mx-auto max-w-3xl px-4 py-8 min-[480px]:px-6 min-[480px]:py-12">
    <header class="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-3xl leading-[1.2] font-bold tracking-tight min-[480px]:text-4xl min-[480px]:leading-[1.2]">
        Список задач
      </h1>
    </header>

    <div class="flex flex-col gap-3 min-[480px]:flex-row min-[480px]:items-end">
      <TaskSearch v-model="search" />
      <button
        ref="addButton"
        class="button button-primary min-h-[2.875rem] px-3.5 py-2.5 text-[.9375rem]"
        type="button"
        @click="openDialog($event.currentTarget)"
      >
        Добавить задачу
      </button>
    </div>

    <div role="status">
      <p v-if="!visibleTasks.length" class="mt-5 text-[#475569]">
        {{ query ? 'Задачи не найдены.' : 'Задач пока нет.' }}
      </p>
    </div>
    <TaskList
      v-if="visibleTasks.length"
      ref="taskList"
      :tasks="visibleTasks"
      @toggle="toggleTask"
      @edit="openDialog"
      @remove="removeTask"
    />

    <TaskDialog
      v-if="dialog"
      :initial-title="dialog.title"
      :editing="dialog.id !== null"
      @save="saveTask"
      @close="closeDialog"
    />
  </main>
</template>
