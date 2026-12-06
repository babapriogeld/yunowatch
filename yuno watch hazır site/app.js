import { genreKeys, genres, getTitle, kinds, matchesQuery, orders, titles } from './catalog.js';
import { cleanName, getState, mergeBackup, onExternalChange, updateState } from './store.js';
import { desktopLinks, findInstaller, INSTALLER, GOFILE_FALLBACK, roomCode } from './download.js';
import { artwork, brand, emptyState, escape, icon } from './ui.js';
import {
  catalogView, desktopView, features, genresView, grid, heroArt, heroCopy, homeView,
  installSlot, libraryView, notFoundView, partyView, profileView, saveButton, slideNumber, titleView,
} from './views.js';

const $ = (selector, root = document) => root.querySelector(selector);
const main = $('#main');
const searchDialog = $('#search-dialog');
const launchDialog = $('#launch-dialog');
const navLinks = [
  ['home', 'Discover', 'home'],
  ['catalog', 'Catalog', 'grid'],
  ['list', 'My List', 'bookmark'],
  ['party', 'Watch Party', 'users'],
];

let active;
let slide = 0;
let toastTimeout;
let backupURL;
let installController;
let visibleTitles = [];
let launchTitle = null;

const navigation = () => navLinks.map(([page, label, symbol]) =>
  `<a href="#${page}" data-nav="${page}">${icon(symbol)}<span>${label}</span></a>`).join('');

$('#header').innerHTML = `<div class="header-inner shell">
  ${brand()}<nav class="desktop-nav" aria-label="Main navigation">${navigation()}</nav>
  <div class="header-tools">
    <button type="button" class="search-trigger" id="open-search" aria-label="Search the catalog" aria-haspopup="dialog">${icon('search')}<span>Search</span><kbd>/</kbd></button>
    <a class="desktop-link" href="#app" data-nav="app" title="Windows app">${icon('monitor')}<span>Get the app</span></a>
    <a class="profile-link icon-btn" id="profile-link" href="#account" data-nav="account" aria-label="Profile">${icon('user')}</a>
  </div>
</div>`;
$('#mobile-nav').innerHTML = navigation();
$('#footer').innerHTML = `<div class="shell footer-inner">${brand()}
  <p>Community scores and popularity data are sourced from <a href="https://anilist.co/" rel="noreferrer noopener">AniList</a>.</p>
  <div><a href="#genres">Genres</a><a href="#app">Windows app</a></div>
</div>`;

function toast(message) {
  const element = $('#toast');
  window.clearTimeout(toastTimeout);
  element.textContent = message;
  element.classList.add('visible');
  toastTimeout = window.setTimeout(() => element.classList.remove('visible'), 2900);
}

function savedMessage(saved, message) {
  toast(saved ? message : 'This browser could not save the change permanently.');
}

function readRoute() {
  const raw = location.hash.slice(1) || 'home';
  const queryStart = raw.indexOf('?');
  const part = queryStart < 0 ? raw : raw.slice(0, queryStart);
  const query = new URLSearchParams(queryStart < 0 ? '' : raw.slice(queryStart + 1));
  const [page, ...suffix] = part.split('-');
  if (page === 'title') {
    const item = /^title-[1-9][0-9]*$/.test(part) && getTitle(Number(suffix[0]));
    return item ? { page, item, nav: 'catalog' } : { page: '404' };
  }
  const legacyGenre = ({ Action: 'action', Adventure: 'adventure', Comedy: 'comedy', Drama: 'drama',
    Fantasy: 'fantasy', Horror: 'horror', Mystery: 'mystery', Romance: 'romance', SciFi: 'scifi', Sports: 'sports' })[suffix[0]];
  if (['catalog', 'movies', 'series', 'popular', 'genre'].includes(page)) {
    const genre = page === 'genre' ? legacyGenre || suffix[0] : query.get('genre');
    if ((page === 'genre' && (suffix.length !== 1 || !genreKeys.includes(genre))) ||
        (page !== 'genre' && suffix.length)) return { page: '404' };
    const type = query.get('type') ?? ({ movies: 'film', series: 'series' })[page];
    const sort = query.get('sort') ?? (page === 'popular' ? 'popular' : 'featured');
    return { page: 'catalog', nav: 'catalog', filters: {
      type: Object.hasOwn(kinds, type) ? type : '',
      genre: genreKeys.includes(genre) ? genre : '',
      sort: Object.hasOwn(orders, sort) ? sort : 'featured',
      q: (query.get('q') || '').slice(0, 80),
    } };
  }
  if (['list', 'history', 'requests'].includes(part)) return { page: 'library', nav: 'list', tab: part };
  return ['home', 'genres', 'party', 'app', 'account'].includes(part)
    ? { page: part, nav: part === 'genres' ? 'catalog' : part }
    : { page: '404' };
}

function syncNavigation() {
  document.querySelectorAll('[data-nav]').forEach((link) => {
    if (link.dataset.nav === active.nav) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  const name = getState().u;
  const profile = $('#profile-link');
  profile.setAttribute('aria-label', name ? 'Profile · ' + name : 'Profile');
  profile.title = name || 'Profile';
  profile.innerHTML = name ? `<span>${escape(Array.from(name)[0].toLocaleUpperCase('en'))}</span>` : icon('user');
}

function render(navigate = false) {
  if (navigate) {
    active = readRoute();
    slide = 0;
    installController?.abort();
    if (searchDialog.open) searchDialog.close();
    if (launchDialog.open) launchDialog.close();
  }
  const state = getState();
  const views = {
    home: () => homeView(state),
    catalog: () => catalogView(active.filters),
    genres: genresView,
    title: () => titleView(active.item, state),
    library: () => libraryView(state, active.tab),
    party: partyView,
    app: desktopView,
    account: () => profileView(state),
    404: notFoundView,
  };
  main.innerHTML = views[active.page]();
  main.classList.remove('page-enter');
  if (navigate) {
    requestAnimationFrame(() => main.classList.add('page-enter'));
    window.scrollTo({ top: 0, behavior: 'instant' });
    main.focus({ preventScroll: true });
  }
  if (active.page === 'catalog') showResults();
  if (active.page === 'app') checkInstall($('#main [data-install-slot]'));
  if (active.page === 'account') setBackupLink();
  if (active.page !== 'account' && backupURL) {
    URL.revokeObjectURL(backupURL);
    backupURL = null;
  }
  syncNavigation();
  const heading = $('h1', main);
  document.title = 'Yuno Watch — ' + (active.page === 'home' ? 'Discover' : heading.innerText.replace(/\s+/g, ' '));
}

function catalogURL(filters) {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set('q', filters.q.trim());
  if (filters.type) params.set('type', filters.type);
  if (filters.genre) params.set('genre', filters.genre);
  if (filters.sort !== 'featured') params.set('sort', filters.sort);
  return '#catalog' + (params.size ? '?' + params : '');
}

function showResults() {
  const { q, type, genre, sort } = active.filters;
  const result = titles.filter((t) => (!type || t.kind === type)
    && (!genre || t.genres.includes(genre)) && matchesQuery(t, q)).sort(orders[sort][1]);
  visibleTitles = result;
  $('#surprise').hidden = result.length < 2;
  const hasFilters = Boolean(q || type || genre || sort !== 'featured');
  $('#result-count').textContent = `${result.length} title${result.length === 1 ? '' : 's'}` + (genre ? ` · ${genres[genre]}` : '');
  $('#clear-filters').hidden = !hasFilters;
  $('#catalog-results').innerHTML = result.length ? grid(result, getState(), 'catalog-grid')
    : emptyState('search', 'No results found', 'Try another name or clear the filters.');
}

function readFilters() {
  const form = $('#catalog-filters');
  const fields = new FormData(form);
  active.filters = Object.fromEntries(['q', 'type', 'genre', 'sort'].map((key) => [key, fields.get(key)]));
  history.replaceState(null, '', catalogURL(active.filters));
  showResults();
}

function switchArt(index) {
  const images = $('#hero-images');
  $('[data-pending]', images)?.remove();
  const template = document.createElement('template');
  template.innerHTML = heroArt(index);
  const next = template.content.firstElementChild;
  next.dataset.pending = '';
  images.append(next);
  $('img', next).decode().catch(() => {}).then(async () => {
    if (!next.isConnected) return;
    const previous = Array.from(images.children).filter((layer) => layer !== next);
    delete next.dataset.pending;
    const animation = next.getAnimations()[0];
    if (animation) await animation.finished.catch(() => {});
    previous.forEach((layer) => layer.remove());
  });
}

function switchSlide(index) {
  if (index === slide || !features[index]) return;
  slide = index;
  switchArt(index);
  const copy = $('#hero-copy');
  copy.innerHTML = `<div class="slide-copy-in">${heroCopy(index, getState())}</div>`;
  $('#hero-index').textContent = slideNumber(index);
  main.querySelectorAll('[data-slide]').forEach((button) => {
    button.setAttribute('aria-pressed', String(Number(button.dataset.slide) === index));
  });
}

function syncSaved(id, focusTarget) {
  const saved = getState().list.includes(id);
  main.querySelectorAll(`[data-save="${id}"]`).forEach((button) => {
    const template = document.createElement('template');
    template.innerHTML = saveButton(getTitle(id), saved, button.classList.contains('poster-save'));
    const next = template.content.firstElementChild;
    button.replaceWith(next);
    if (button === focusTarget) next.focus({ preventScroll: true });
  });
}

function toggleSaved(button) {
  const id = Number(button.dataset.save);
  if (!getTitle(id)) return;
  const saved = updateState((current) => ({ ...current,
    list: current.list.includes(id) ? current.list.filter((item) => item !== id) : [id, ...current.list] }));
  const added = getState().list.includes(id);
  if (active.page === 'library') {
    const cards = Array.from(main.querySelectorAll('.poster-card'));
    const focusIndex = cards.indexOf(button.closest('.poster-card'));
    render();
    const next = main.querySelectorAll('.poster-card button');
    (next[Math.min(focusIndex, next.length - 1)] || $('.sub-nav [aria-current]', main))?.focus();
  } else {
    syncSaved(id, document.activeElement === button ? button : null);
  }
  savedMessage(saved, added ? 'Added to your list.' : 'Removed from your list.');
}

function syncWatched(button) {
  const id = Number(button.dataset.watched);
  if (!getTitle(id)) return;
  const watched = getState().watched.includes(id);
  button.setAttribute('aria-pressed', String(watched));
  button.innerHTML = icon(watched ? 'check' : 'clock') +
    `<span>${watched ? 'Marked as watched' : 'Mark as watched'}</span>`;
}

function toggleWatched(button) {
  const id = Number(button.dataset.watched);
  if (!getTitle(id)) return;
  const saved = updateState((current) => ({ ...current, watched: current.watched.includes(id)
    ? current.watched.filter((item) => item !== id) : [id, ...current.watched] }));
  syncWatched(button);
  savedMessage(saved, getState().watched.includes(id) ? 'Added to watched.' : 'Removed from watched.');
}

function setBackupLink() {
  if (backupURL) URL.revokeObjectURL(backupURL);
  const blob = new Blob([JSON.stringify(getState(), null, 2)], { type: 'application/json' });
  backupURL = URL.createObjectURL(blob);
  $('#export-backup').href = backupURL;
}

async function checkInstall(slot) {
  installController?.abort();
  const controller = new AbortController();
  installController = controller;
  const timeout = window.setTimeout(() => controller.abort(), 4800);
  const available = await findInstaller(controller.signal);
  window.clearTimeout(timeout);
  if (!slot?.isConnected || installController !== controller) return;
  slot.innerHTML = available
    ? `<a class="btn primary" href="${INSTALLER}" download>${icon('download')} Download for Windows</a>`
    : `<a class="btn primary" href="${GOFILE_FALLBACK}" target="_blank" rel="noopener noreferrer">${icon('download')} Download from Gofile</a>`;
}

function openLaunch(action, value) {
  launchTitle = action === 'watch' ? getTitle(value) : null;
  if (action === 'watch' && !launchTitle) return;
  const code = action === 'join' ? roomCode(value) : null;
  if (action === 'join' && !code) return;
  const heading = { create: 'Create room', join: 'Join room', watch: 'Watch in app' }[action];
  const copy = { create: 'Send a create-room request to the Windows app.',
    join: 'Send a join request to the Windows app.',
    watch: `Send a request to open ${launchTitle?.name || ''} in the Windows app.` }[action];
  const link = desktopLinks[action](code ?? value);
  launchDialog.innerHTML = `<div class="dialog-top">
    <span class="feature-icon">${icon('monitor')}</span>
    <button type="button" class="icon-btn dialog-close" data-close aria-label="Close dialog">${icon('close')}</button>
  </div>
  <h2 id="launch-heading">${heading}</h2><p>${escape(copy)}</p>
  ${code ? `<p class="staged-code">Room code <strong>${code}</strong></p>` : ''}
  <a class="btn primary" id="open-desktop" href="${link}" autofocus>${icon('play')} Open Yuno Watch</a>
  <p class="inline-note" id="launch-status" role="status">Your browser may ask for confirmation to open the app.</p>
  ${installSlot()}`;
  launchDialog.showModal();
  $('#open-desktop').focus();
  checkInstall($('[data-install-slot]', launchDialog));
}

searchDialog.innerHTML = `<div class="search-top">
  <h2 id="search-heading">Search the catalog</h2>
  <button type="button" class="icon-btn dialog-close" data-close aria-label="Close search">${icon('close')}</button>
</div>
<form id="search-form" class="search-form">
  <label class="input-wrap">${icon('search')}<input id="query" type="search" placeholder="Search anime, film or genre…" maxlength="80" aria-label="Search anime, film or genre" autocomplete="off" autofocus></label>
  <button type="submit" class="btn primary">Search</button>
</form>
<p class="search-status" id="search-status" role="status"></p>
<ul class="search-results" id="search-results"></ul>
<div class="search-foot"><a href="#catalog" class="text-link">Go to full catalog</a><span><kbd>Esc</kbd> Close</span></div>`;
const queryInput = $('#query');

function showSuggestions() {
  const query = queryInput.value.trim();
  const picks = query ? titles.filter((title) => matchesQuery(title, query)).slice(0, 5) : [1, 9, 4].map(getTitle);
  $('#search-status').textContent = query ? (picks.length ? 'Matching titles' : 'No matching titles') : 'Start exploring here';
  $('#search-results').innerHTML = picks.map((title) => `<li><a href="#title-${title.id}">
    ${artwork(title, { eager: true })}<span><b>${escape(title.name)}</b><small>${kinds[title.kind]} · ${title.year}</small></span>
  </a></li>`).join('');
}

function openSearch() {
  if (searchDialog.open || launchDialog.open) return;
  queryInput.value = active.page === 'catalog' ? active.filters.q : '';
  showSuggestions();
  searchDialog.showModal();
  queryInput.focus();
  queryInput.select();
}

function validateJoin(form) {
  const field = $('#room-code');
  const error = $('#room-error');
  const code = roomCode(new FormData(form).get('code'));
  if (code) {
    field.value = code;
    error.hidden = true;
    field.removeAttribute('aria-invalid');
    openLaunch('join', code);
    return;
  }
  error.hidden = false;
  error.textContent = 'Enter 5 characters. Only A–Z letters and 0–9 digits are allowed.';
  field.setAttribute('aria-invalid', 'true');
  field.focus();
}

main.addEventListener('click', (event) => {
  const save = event.target.closest('[data-save]');
  const watched = event.target.closest('[data-watched]');
  const feature = event.target.closest('[data-slide]');
  const watch = event.target.closest('[data-watch]');
  if (save) toggleSaved(save);
  if (watched) toggleWatched(watched);
  if (feature) switchSlide(Number(feature.dataset.slide));
  if (watch) openLaunch('watch', Number(watch.dataset.watch));
  if (event.target.closest('[data-create]')) openLaunch('create');
  if (event.target.id === 'clear-filters') {
    active.filters = { type: '', genre: '', q: '', sort: 'featured' };
    history.replaceState(null, '', '#catalog');
    render();
    $('[name="q"]', main).focus();
  }
  if (event.target.closest('#surprise') && visibleTitles.length > 1) {
    const title = visibleTitles[Math.floor(Math.random() * visibleTitles.length)];
    location.hash = 'title-' + title.id;
  }
  if (event.target.closest('#import-backup')) $('#backup-file').click();
});

main.addEventListener('keydown', (event) => {
  const button = event.target.closest('[data-slide]');
  const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!button || !direction) return;
  event.preventDefault();
  const index = (Number(button.dataset.slide) + direction + features.length) % features.length;
  switchSlide(index);
  $(`[data-slide="${index}"]`).focus();
});

main.addEventListener('input', (event) => {
  if (event.target.matches('#catalog-filters input')) readFilters();
  if (event.target.id === 'room-code' && event.target.hasAttribute('aria-invalid')) {
    event.target.removeAttribute('aria-invalid');
    $('#room-error').hidden = true;
  }
});

main.addEventListener('change', async (event) => {
  if (event.target.matches('#catalog-filters select')) readFilters();
  if (event.target.id !== 'backup-file' || !event.target.files.length) return;
  const status = $('#backup-status');
  try {
    const saved = await mergeBackup(event.target.files[0]);
    if (status.isConnected) {
      status.textContent = saved ? 'Library backup merged.' : 'Backup opened for this session. The browser did not allow permanent saving.';
      $('#profile-form input').value = getState().u;
      setBackupLink();
    }
    syncNavigation();
  } catch (error) {
    if (status.isConnected) status.textContent = error instanceof SyntaxError
      ? 'The file does not contain valid JSON.' : 'The file could not be read as a Yuno Watch backup.';
  } finally {
    event.target.value = '';
  }
});

main.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  if (form.id === 'join-form') validateJoin(form);
  if (form.id === 'catalog-filters') readFilters();
  if (form.id === 'profile-form') {
    const name = cleanName(new FormData(form).get('name'));
    const saved = updateState((current) => ({ ...current, u: name }));
    form.elements.name.value = name;
    syncNavigation();
    setBackupLink();
    savedMessage(saved, 'Profile saved.');
  }
});

$('#open-search').addEventListener('click', openSearch);
$('#skip-link').addEventListener('click', (event) => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView();
});

document.addEventListener('keydown', (event) => {
  const editing = event.target.closest?.('input, textarea, select, [contenteditable]');
  if ((!editing && event.key === '/') || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k')) {
    if (launchDialog.open) return;
    event.preventDefault();
    openSearch();
  }
});
document.addEventListener('error', (event) => {
  if (event.target instanceof HTMLImageElement && event.target.closest('.poster-art, .hero-art, .detail-top, .film-card')) {
    event.target.hidden = true;
  }
}, true);

$('#search-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const target = catalogURL({ q: queryInput.value, type: '', genre: '', sort: 'featured' });
  searchDialog.close();
  if (location.hash === target) main.focus();
  else location.hash = target;
});
queryInput.addEventListener('input', showSuggestions);
searchDialog.addEventListener('click', (event) => {
  if (event.target.closest('a[href^="#"]')) searchDialog.close();
});
searchDialog.addEventListener('keydown', (event) => {
  if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
  const links = Array.from(searchDialog.querySelectorAll('.search-results a'));
  if (!links.length || (event.target !== queryInput && !links.includes(event.target))) return;
  event.preventDefault();
  const index = links.indexOf(event.target);
  const next = event.key === 'ArrowDown' ? (index + 1) % links.length : index - 1;
  (links[index === -1 && next < 0 ? links.length - 1 : next] || queryInput).focus();
});

for (const dialog of [searchDialog, launchDialog]) {
  let startedOnBackdrop = false;
  dialog.addEventListener('pointerdown', (event) => {
    startedOnBackdrop = event.target === dialog;
  });
  dialog.addEventListener('click', (event) => {
    if (event.target.closest('[data-close]') || (event.target === dialog && startedOnBackdrop)) dialog.close();
  });
}

launchDialog.addEventListener('click', (event) => {
  if (!event.target.closest('#open-desktop')) return;
  const message = $('#launch-status');
  message.textContent = 'Open request sent. If needed, check the confirmation prompt in your browser.';
  if (!launchTitle) return;
  const id = launchTitle.id;
  const saved = updateState((current) => ({ ...current, hist: [id, ...current.hist.filter((item) => item !== id)] }));
  if (!saved) message.textContent += ' The request could not be permanently saved to history.';
});

onExternalChange(() => {
  syncNavigation();
  if (active.page === 'library') render();
  if (active.page === 'account') setBackupLink();
  const buttons = Array.from(main.querySelectorAll('[data-save]'));
  const focused = document.activeElement;
  new Set(buttons.map((button) => Number(button.dataset.save))).forEach((id) => syncSaved(id, focused));
  main.querySelectorAll('[data-watched]').forEach(syncWatched);
});

window.addEventListener('hashchange', () => render(true));
active = readRoute();
render();
