const paths = {
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
  bookmark: '<path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1Z"/>',
  users: '<circle cx="9" cy="7" r="3.2"/><path d="M2.5 20v-1a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v1M16 4.2a3.2 3.2 0 0 1 0 6.1m1.5 4a5 5 0 0 1 4 4.7v1"/>',
  search: '<circle cx="10.7" cy="10.7" r="6.4"/><path d="m16 16 4.6 4.6"/>',
  user: '<circle cx="12" cy="8" r="3.2"/><path d="M5 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1"/>',
  monitor: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
  star: '<path d="m12 2.7 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9Z" fill="currentColor" stroke="none"/>',
  play: '<path d="M8 4.8a.8.8 0 0 0-1.2.7v13a.8.8 0 0 0 1.2.7l11-6.5a.8.8 0 0 0 0-1.4Z" fill="currentColor" stroke="none"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  film: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M8 5l-3 5m9-5-3 5m9-5-3 5"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>',
  flame: '<path d="M13 3c1 4 6 7 6 12a7 7 0 0 1-14 0c0-3 1.7-5.6 3.4-7.4.1 2 1 3 2 3.4C12 8 13 5.8 13 3Z"/>',
  spark: '<path d="M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z" fill="currentColor" stroke="none"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 8h.01m8 0h.01M12 12h.01M8 16h.01m8 0h.01"/>',
  windows: '<path d="M3 4.7 11 3.6V11H3zm9.5-1.3L21 2v9h-8.5zM3 12.5h8v7.8l-8-1.1zm9.5 0H21V22l-8.5-1.4z" fill="currentColor" stroke="none"/>',
  ticket: '<path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4Zm12 0v2m0 3v2m0 3v2"/>',
};

export function icon(name, css = '') {
  return `<svg class="icon ${css}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ''}</svg>`;
}

export function escape(value) {
  const replacements = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, (char) => replacements[char]);
}

export const brand = () => `<a class="brand" href="#home" aria-label="Yuno Watch home">
  <img width="40" height="40" src="./assets/mark.svg" alt="">
  <span>YUNO<span class="brand-accent">WATCH</span></span>
</a>`;

export const artwork = (title, { eager = false, source = title.poster } = {}) => `<div class="poster-art">
  <span class="art-fallback" aria-hidden="true">${icon('film')}<span>${escape(title.name)}</span></span>
  ${source ? `<img src="${source}" alt="" ${eager ? '' : 'loading="lazy"'} decoding="async">` : ''}
</div>`;

export function emptyState(graphic, heading, copy, link = '') {
  return `<div class="empty"><span class="empty-symbol">${icon(graphic)}</span>
    <h2>${heading}</h2><p>${copy}</p>${link}</div>`;
}
