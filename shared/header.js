export function headerContent(pathname, language = 'en') {
  const links = [
    ['/', 'Home'],
    ['/blog/', 'Blog'],
    ['/opensource/', 'Open source'],
    ['/newsletter/', 'Newsletter (ES)'],
  ];
  const navigation = links.map(([href, label]) => {
    const active = pathname === href ? 'page' :
      href !== '/' && pathname.startsWith(href) ? 'true' : null;
    return `<a href="${href}"${active ? ` aria-current="${active}"` : ''}${href === '/newsletter/' ? ' hreflang="es"' : ''}>${label}</a>`;
  }).join('\n');
  return `<nav class="global-nav" aria-label="${language === 'es' ? 'Navegaci\u00f3n principal' : 'Main navigation'}">
  <a class="global-brand" href="/"><img class="global-avatar" src="/shared/avatar.png" width="32" height="32" alt="" decoding="async"><span class="global-mark" aria-hidden="true">&gt;_</span>asancheza<span class="global-caption">Alejandro Sanchez Acosta</span></a>
  <div class="global-links">
    ${navigation}
    <button id="theme-toggle" type="button" aria-label="${language === 'es' ? 'Cambiar tema' : 'Change theme'}" hidden>
      <svg class="sun-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>
      <svg class="moon-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/></svg>
    </button>
  </div>
</nav>`;
}
