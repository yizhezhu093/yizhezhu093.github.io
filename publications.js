// The complete bibliography and its section links work without JavaScript.
(() => {
  const form = document.querySelector('#paper-search');
  const query = form.elements.namedItem('q');
  const area = form.elements.namedItem('area');
  const count = document.querySelector('#result-count');
  const clear = document.querySelector('button[form="paper-search"]');
  const empty = document.querySelector('#empty-results');
  const starNote = document.querySelector('#star-note');

  function normalize(text) {
    return text.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }

  const entries = Array.from(document.querySelectorAll('.publication'), row => ({
    row,
    areas: row.dataset.areas.split(' '),
    text: normalize([
      row.querySelector('.paper-title').textContent,
      row.querySelector('.paper-details').textContent,
      row.id.replace('paper-', 'arXiv '),
    ].join(' ')),
  }));
  const sections = Array.from(document.querySelectorAll('.paper-section'), section => ({
    section,
    link: document.querySelector('.jump-links a[href="#' + section.getAttribute('aria-labelledby') + '"]'),
  }));

  function filter(updateAddress) {
    const words = normalize(query.value).split(' ').filter(Boolean);
    let total = 0;
    let hasStar = false;
    for (const {row, areas, text} of entries) {
      row.hidden = (area.value && !areas.includes(area.value)) || !words.every(word => text.includes(word));
      if (!row.hidden) {
        total++;
        if (row.querySelector('sup')) hasStar = true;
      }
    }
    for (const {section, link} of sections) {
      const hits = section.querySelectorAll('.publication:not([hidden])').length;
      section.hidden = link.hidden = hits === 0;
      link.querySelector('span').textContent = hits;
    }
    const active = !!(area.value || query.value);
    clear.hidden = !active;
    empty.hidden = total !== 0;
    starNote.hidden = !hasStar;
    count.textContent = active ? total + ' of ' + entries.length + ' publications' : '';

    if (updateAddress && location.protocol !== 'file:') {
      const url = new URL(location.href);
      for (const field of [query, area]) {
        if (field.value.trim()) url.searchParams.set(field.name, field.value.trim());
        else url.searchParams.delete(field.name);
      }
      url.hash = '';
      history.replaceState(null, '', url);
    }
  }

  function restore() {
    const params = new URLSearchParams(location.search);
    query.value = params.get('q') || '';
    area.value = params.get('area') || '';
    if (area.selectedIndex < 0) area.selectedIndex = 0;
    filter(false);
  }
  query.addEventListener('input', () => filter(true));
  area.addEventListener('change', () => filter(true));
  form.addEventListener('submit', event => {
    event.preventDefault();
    filter(true);
  });
  form.addEventListener('reset', event => {
    event.preventDefault();
    query.value = area.value = '';
    filter(true);
    query.focus();
  });
  window.addEventListener('popstate', restore);
  restore();
  form.hidden = false;
})();
