(() => {
 const filter = new URLSearchParams(location.search).get('type');
 const links = document.querySelectorAll('.filters a');
 const sections = Array.from(document.querySelectorAll('[data-category]'));
 const aliases = { facade: 'architecture', commercial: 'cafes' };
 const category = Object.hasOwn(aliases, filter) ? aliases[filter] : filter;
 if (!sections.some(section => section.dataset.category === category)) return;
 for (const section of sections) section.hidden = section.dataset.category !== category;
 for (const link of links) {
  if (new URL(link.href).searchParams.get('type') === category) link.setAttribute('aria-current', 'page');
  else link.removeAttribute('aria-current');
 }
})();
