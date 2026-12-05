(() => {
  const storageKey = 'todo-tasks';
  const search = document.querySelector('[data-search]');
  const addButton = document.querySelector('[data-add]');
  const list = document.querySelector('[data-task-list]');
  const emptyMessage = document.querySelector('[data-empty]');
  const template = document.querySelector('[data-task-template]');
  const dialog = document.querySelector('[data-dialog]');
  const heading = document.querySelector('[data-dialog-heading]');
  const form = document.querySelector('[data-task-form]');
  const titleInput = document.querySelector('[data-task-title]');
  const rows = new Map();
  let tasks = readTasks();
  let editingId = null;
  let opener;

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

  function saveTasks() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(tasks));
    } catch {
      // Keep the current list usable when storage is unavailable.
    }
  }

  function render() {
    const query = search.value.trim().toLocaleLowerCase('ru');
    const visible = tasks
      .filter(task => task.title.toLocaleLowerCase('ru').includes(query))
      .sort((first, second) => Number(first.done) - Number(second.done));
    const fragment = document.createDocumentFragment();
    rows.clear();

    visible.forEach((task, index) => {
      const row = template.content.firstElementChild.cloneNode(true);
      const checkbox = row.querySelector('[data-task-toggle]');
      const label = row.querySelector('[data-task-label]');
      row.dataset.id = task.id;
      checkbox.id = 'task-checkbox-' + index;
      checkbox.checked = task.done;
      label.htmlFor = checkbox.id;
      label.textContent = task.title;
      label.dataset.done = String(task.done);
      row.querySelector('[data-task-edit]').setAttribute('aria-label', 'Редактировать «' + task.title + '»');
      row.querySelector('[data-task-remove]').setAttribute('aria-label', 'Удалить «' + task.title + '»');
      rows.set(task.id, row);
      fragment.append(row);
    });

    list.replaceChildren(fragment);
    emptyMessage.textContent = visible.length ? '' : query ? 'Задачи не найдены.' : 'Задач пока нет.';
    emptyMessage.hidden = visible.length > 0;
  }

  function openDialog(button, task) {
    opener = button;
    editingId = task?.id ?? null;
    heading.textContent = task ? 'Редактировать задачу' : 'Добавить задачу';
    titleInput.value = task?.title ?? '';
    titleInput.setCustomValidity('');
    dialog.showModal();
    titleInput.focus();
  }

  addButton.addEventListener('click', () => openDialog(addButton));
  search.addEventListener('input', render);
  dialog.querySelector('[data-dialog-close]').addEventListener('click', () => dialog.close());
  titleInput.addEventListener('input', () => titleInput.setCustomValidity(''));

  dialog.addEventListener('close', () => {
    const nextFocus = opener?.isConnected
      ? opener
      : rows.get(editingId)?.querySelector('[data-task-edit]') ?? addButton;
    nextFocus.focus();
    opener = null;
    editingId = null;
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const title = titleInput.value.trim();
    if (!title) {
      titleInput.setCustomValidity('Введите название задачи.');
      titleInput.reportValidity();
      return;
    }

    if (editingId !== null) {
      tasks.find(task => task.id === editingId).title = title;
    } else {
      const id = crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)),
        byte => byte.toString(16).padStart(2, '0')).join('');
      tasks.push({ id, title, done: false });
    }

    saveTasks();
    render();
    dialog.close();
  });

  list.addEventListener('change', event => {
    if (!event.target.matches('[data-task-toggle]')) return;
    const { id } = event.target.closest('[data-task]').dataset;
    tasks.find(task => task.id === id).done = event.target.checked;
    saveTasks();
    render();
    rows.get(id)?.querySelector('[data-task-toggle]').focus();
  });

  list.addEventListener('click', event => {
    const button = event.target.closest('[data-task-edit], [data-task-remove]');
    if (!button) return;

    const { id } = button.closest('[data-task]').dataset;
    if (button.matches('[data-task-edit]')) {
      openDialog(button, tasks.find(task => task.id === id));
      return;
    }

    const oldIndex = Array.from(rows.keys()).indexOf(id);
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    render();

    const remaining = Array.from(rows.values());
    const neighbor = remaining[oldIndex] ?? remaining[oldIndex - 1];
    (neighbor?.querySelector('[data-task-toggle]') ?? addButton).focus();
  });

  render();
})();
