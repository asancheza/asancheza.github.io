export function initializeTheme(doc = document) {
  const button = doc.querySelector('#theme-toggle');
  const root = doc.documentElement;
  const systemTheme = doc.defaultView.matchMedia('(prefers-color-scheme: light)');
  const currentTheme = () => root.dataset.theme || (systemTheme.matches ? 'light' : 'dark');
  const update = () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    const label = root.lang === 'es' ?
      `Cambiar al tema ${next === 'light' ? 'claro' : 'oscuro'}` :
      `Switch to ${next} theme`;
    button.dataset.nextTheme = next;
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
  };
  const toggle = () => {
    root.dataset.theme = currentTheme() === 'dark' ? 'light' : 'dark';
    update();
  };
  button.addEventListener('click', toggle);
  systemTheme.addEventListener('change', update);
  update();
  button.hidden = false;
  return () => {
    button.removeEventListener('click', toggle);
    systemTheme.removeEventListener('change', update);
  };
}
