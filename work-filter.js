(() => {
  const aliases = { facade: 'architecture', commercial: 'cafes' };
  const links = document.querySelectorAll('.filters a');
  const sections = Array.from(document.querySelectorAll('.projects-category[data-category]'));

  function showCategory() {
    const type = new URLSearchParams(location.search).get('type');
    const key = Object.hasOwn(aliases, type) ? aliases[type] : type;
    const selected = sections.find(section => section.dataset.category === key);
    for (const section of sections) {
      const hide = !!selected && section !== selected;
      section.hidden = hide;
      // The grid layout overrides the browser's default hidden style.
      section.style.display = hide ? 'none' : '';
      section.style.marginBlockStart = section === selected ? '0' : '';
    }
    for (const link of links) {
      const filter = new URL(link.href).searchParams.get('type');
      if (filter === (selected?.dataset.category ?? null)) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  }

  showCategory();
  window.addEventListener('pageshow', showCategory);
})();
