<script setup>
defineProps({ modelValue: { type: String, required: true } });
const emit = defineEmits(['update:modelValue']);
</script>

<template>
  <div class="min-w-0 flex-1">
    <label class="field-label" for="task-search">Поиск по названию</label>
    <input
      id="task-search"
      :value="modelValue"
      class="text-field"
      type="search"
      placeholder="Поиск задач"
      @input="emit('update:modelValue', $event.target.value)"
    >
  </div>
</template>
