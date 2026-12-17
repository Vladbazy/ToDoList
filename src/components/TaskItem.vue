<script setup>
import { useId } from 'vue';

defineProps({ task: { type: Object, required: true } });
const emit = defineEmits(['toggle', 'edit', 'remove']);
const checkboxId = useId();
</script>

<template>
  <li class="grid items-center gap-3 rounded-lg border border-[#cbd5e1] bg-white p-3 min-[480px]:grid-cols-[minmax(0,1fr)_auto] min-[480px]:px-4">
    <div class="flex items-center gap-3">
      <input
        :id="checkboxId"
        :checked="task.done"
        class="task-toggle m-0 size-5 flex-none cursor-pointer accent-[#205b42]"
        type="checkbox"
        @change="emit('toggle', $event.currentTarget)"
      >
      <label
        :for="checkboxId"
        :data-done="task.done"
        class="[overflow-wrap:anywhere] data-[done=true]:text-[#475569] data-[done=true]:line-through"
      >{{ task.title }}</label>
    </div>
    <div class="flex flex-wrap items-center gap-2 ps-8 min-[480px]:ps-0">
      <button
        class="button button-secondary min-h-8 px-2.5 py-1 text-sm"
        type="button"
        :aria-label="`Редактировать «${task.title}»`"
        @click="emit('edit', $event.currentTarget)"
      >
        Редактировать
      </button>
      <button
        class="button button-secondary min-h-8 px-2.5 py-1 text-sm"
        type="button"
        :aria-label="`Удалить «${task.title}»`"
        @click="emit('remove')"
      >
        Удалить
      </button>
    </div>
  </li>
</template>
