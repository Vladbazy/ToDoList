(() => {
  const key = 'todo-theme';
  const button = document.querySelector('[data-theme-toggle]');
  let dark = false;

  try {
    dark = localStorage.getItem(key) === 'dark';
  } catch {
    // The default light theme also works without storage.
  }

  function applyTheme() {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    button.setAttribute('aria-pressed', String(dark));
  }

  applyTheme();
  button.addEventListener('click', () => {
    dark = !dark;
    applyTheme();

    try {
      localStorage.setItem(key, dark ? 'dark' : 'light');
    } catch {
      // The current page can still switch themes.
    }
  });
})();
