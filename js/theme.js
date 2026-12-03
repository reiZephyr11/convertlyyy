import { createIcons } from 'lucide';

export function bindTheme(iconLibrary) {
  const button = document.querySelector('#theme-toggle');
  const body = document.body;
  const setTheme = (theme) => {
    body.dataset.theme = theme;
    const dark = theme === 'dark';
    button.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} mode`);
    button.innerHTML = `<i data-lucide="${dark ? 'sun' : 'moon'}"></i>`;
    document.querySelector('meta[name="theme-color"]').content = dark ? '#111315' : '#ffffff';
    createIcons({ icons: { Moon: iconLibrary.Moon, Sun: iconLibrary.Sun } });
  };
  setTheme(localStorage.getItem('convertly-theme') || 'light');
  button.addEventListener('click', () => {
    const theme = body.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('convertly-theme', theme);
    setTheme(theme);
  });
}
