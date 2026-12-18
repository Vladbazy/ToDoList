<script setup>
import { onMounted, ref } from 'vue';

const props = defineProps({
  initialTitle: { type: String, required: true },
  editing: { type: Boolean, required: true },
});
const emit = defineEmits(['save', 'close']);
const dialog = ref(null);
const title = ref(props.initialTitle);
const titleInput = ref(null);
const submitButton = ref(null);

onMounted(() => {
  dialog.value.showModal();
  titleInput.value.focus();
});

function close() {
  dialog.value.close();
  emit('close');
}

function submit() {
  const trimmedTitle = title.value.trim();
  if (!trimmedTitle) {
    titleInput.value.setCustomValidity('Введите название задачи.');
    titleInput.value.reportValidity();
    return;
  }

  emit('save', trimmedTitle);
  close();
}

function keepFocusInside(event) {
  const first = titleInput.value;
  const last = submitButton.value;
  if (event.shiftKey && event.target === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && event.target === last) {
    event.preventDefault();
    first.focus();
  }
}
</script>

<template>
  <dialog
    ref="dialog"
    class="m-auto max-h-[calc(100%_-_2rem)] w-[min(28rem,calc(100%_-_2rem))] rounded-lg border border-[#cbd5e1] bg-white p-5 text-[#172331] backdrop:bg-[rgb(15_23_42_/_0.55)] min-[480px]:p-6"
    aria-labelledby="dialog-title"
    @cancel.prevent="close"
    @keydown.tab="keepFocusInside"
  >
    <h2 id="dialog-title" class="mb-4 text-xl leading-[1.4] font-bold">
      {{ editing ? 'Редактировать задачу' : 'Добавить задачу' }}
    </h2>
    <form class="grid gap-4" @submit.prevent="submit">
      <div>
        <label class="field-label" for="task-title">Название задачи</label>
        <input
          id="task-title"
          ref="titleInput"
          v-model="title"
          class="text-field"
          type="text"
          required
          autofocus
          @input="titleInput.setCustomValidity('')"
        >
      </div>
      <div class="flex flex-wrap justify-end gap-2">
        <button
          class="button button-secondary min-h-[2.875rem] px-3.5 py-2.5 text-[.9375rem]"
          type="button"
          @click="close"
        >
          Отмена
        </button>
        <button
          ref="submitButton"
          class="button button-primary min-h-[2.875rem] px-3.5 py-2.5 text-[.9375rem]"
          type="submit"
        >
          Сохранить
        </button>
      </div>
    </form>
  </dialog>
</template>
