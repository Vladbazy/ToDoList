<script setup>
import { ref } from 'vue';
import TaskItem from './TaskItem.vue';

defineProps({ tasks: { type: Array, required: true } });
const emit = defineEmits(['toggle', 'edit', 'remove']);
const list = ref(null);

function focusCheckbox(index) {
  list.value.children[index].querySelector('input[type="checkbox"]').focus();
}

defineExpose({ focusCheckbox });
</script>

<template>
  <ul ref="list" class="mt-5 grid list-none gap-3 p-0" role="list">
    <TaskItem
      v-for="task in tasks"
      :key="task.id"
      :task="task"
      @toggle="emit('toggle', task.id, $event)"
      @edit="emit('edit', $event, task)"
      @remove="emit('remove', task.id)"
    />
  </ul>
</template>
