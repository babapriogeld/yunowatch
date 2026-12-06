import { titles, genres, genreKeys, kinds, orders, getTitle, scoreText } from './catalog.js';
import { artwork, emptyState, escape, icon } from './ui.js';

export const features = [
  { id: 1, lines: ['Solo', 'Leveling'], image: './assets/hero-1.webp', small: './assets/hero-1-small.webp', copy: 'The weakest hunter returns from a deadly dungeon and finds a system only he can see.' },
  { id: 5, lines: ['Demon', 'Slayer'], image: './assets/hero-5.webp', copy: 'Losing everything in one night, Tanjiro takes up his blade to save his sister.' },
  { id: 4, lines: ['Attack', 'on Titan'], image: './assets/hero-4.webp', copy: 'When the giant walls fall, Eren and his friends face the Titans and the secrets of their world.' },
];

const sectionHead = (id, symbol, title, link = '') => `<div class="section-head">
  <h2 id="${id}"><span class="heading-icon">${icon(symbol)}</span>${title}</h2>${link}
</div>`;
const seeAll = (href, label = 'See all') => `<a class="text-link" href="${href}">${label}</a>`;
const pageHead = (label, title, copy = '') => `<header class="page-head">
  <p class="eyebrow"><i></i>${label}</p><h1>${title}</h1>${copy ? `<p>${copy}</p>` : ''}
</header>`;
const CTA = '<a class="btn primary" href="#catalog">Browse catalog</a>';

export function saveButton(title, saved, compact = false) {
  const label = saved ? 'Remove from list' : 'Add to my list';
  const stableLabel = compact ? title.name + ' · In my list' : 'In my list';
  return `<button type="button" class="${compact ? 'poster-save icon-btn' : 'btn secondary'}${saved ? ' is-saved' : ''}"
    data-save="${title.id}" aria-pressed="${saved}" aria-label="${escape(stableLabel)}" title="${label}">
    ${icon(saved ? 'check' : compact ? 'plus' : 'bookmark')}${compact ? '' : `<span>${label}</span>`}
  </button>`;
}

export function posterCard(title, state, eager = false) {
  return `<article class="poster-card">
    <a class="poster-link" href="#title-${title.id}">
      ${artwork(title, { eager })}
      <span class="poster-score" aria-label="AniList score ${scoreText(title)}">${icon('star')}${scoreText(title)}</span>
      <span class="poster-name">${escape(title.name)}</span>
      <span class="poster-meta">${kinds[title.kind]} <i></i> ${title.year}</span>
    </a>
    ${saveButton(title, state.list.includes(title.id), true)}
  </article>`;
}

export function grid(items, state, css = '', eager = false) {
  return `<div class="poster-grid ${css}">${items.map((title) => posterCard(title, state, eager)).join('')}</div>`;
}

export function heroArt(index, priority = false) {
  const f = features[index];
  return `<div class="hero-art hero-art-${f.id}">
    ${f.small ? `<picture><source media="(max-width: 620px)" srcset="${f.small}"><img src="${f.image}" alt="" ${priority ? 'fetchpriority="high"' : ''} decoding="async"></picture>`
    : `<img src="${f.image}" alt="" decoding="async">`}
  </div>`;
}

export function heroCopy(index, state) {
  const f = features[index];
  const t = getTitle(f.id);
  return `<p class="eyebrow hero-eyebrow"><i></i>FEATURED</p>
    <h1 lang="en">${f.lines.map((line) => `<span>${escape(line)}</span>`).join(' ')}</h1>
    <div class="hero-meta">
      <span class="hero-score">${icon('star')}${scoreText(t)}</span><i></i>
      <span>${t.year}</span><i></i><span>${t.genres.slice(0, 2).map((key) => genres[key]).join(' / ')}</span>
    </div>
    <p class="hero-description">${escape(f.copy)}</p>
    <div class="actions">
      <a class="btn primary" href="#title-${t.id}">${icon('film')} View details</a>
      ${saveButton(t, state.list.includes(t.id))}
    </div>`;
}

const slideNumber = (index) => String(index + 1).padStart(2, '0');
export { slideNumber };

function hero(state) {
  return `<section class="hero" aria-roledescription="carousel" aria-label="Featured titles">
    <div class="hero-images" id="hero-images">${heroArt(0, true)}</div>
    <div class="hero-shade"></div><div class="hero-frame" aria-hidden="true"></div>
    <div class="hero-copy" id="hero-copy" aria-live="polite">${heroCopy(0, state)}</div>
    <div class="hero-controls" role="group" aria-label="Browse featured titles">
      <span class="hero-index" aria-hidden="true"><b id="hero-index">01</b> <span>/ 03</span></span>
      ${features.map((f, i) => `<button type="button" class="slide-button" data-slide="${i}" aria-label="${escape(getTitle(f.id).name)}" aria-pressed="${i === 0}"><i></i></button>`).join('')}
    </div>
  </section>`;
}

const ranked = [...titles].sort(orders.score[1]);
const curated = [4, 6, 5, 2].map(getTitle);
const films = [9, 10, 12, 11].map(getTitle);
const genreIcons = { action: 'bolt', adventure: 'ticket', comedy: 'spark', drama: 'film', fantasy: 'spark', horror: 'flame', mystery: 'search', romance: 'star', scifi: 'bolt', sports: 'flame' };

function rankList() {
  return `<ol class="ranking">
    ${ranked.slice(0, 4).map((t, index) => `<li><a href="#title-${t.id}">
      <span class="rank-index" aria-hidden="true">${slideNumber(index)}</span>${artwork(t, { eager: true, source: './assets/rank-' + t.id + '.webp' })}
      <span class="rank-copy"><b>${escape(t.name)}</b><small>${kinds[t.kind]} · ${t.year}</small></span>
      <span class="rank-score" aria-label="AniList score ${scoreText(t)}">${icon('star')}${scoreText(t)}</span>
    </a></li>`).join('')}
  </ol>`;
}

function genreTile(key) {
  const count = titles.filter((t) => t.genres.includes(key)).length;
  return `<a class="genre-tile genre-${key}" href="#genre-${key}">${icon(genreIcons[key])}
    <span><b>${genres[key]}</b><small>${count} title${count === 1 ? '' : 's'}</small></span>
  </a>`;
}

export function homeView(state) {
  return `${hero(state)}
  <div class="home-columns">
    <section aria-labelledby="curated-heading">
      ${sectionHead('curated-heading', 'flame', 'Featured series', seeAll('#series'))}
      ${grid(curated, state, 'shelf', true)}
    </section>
    <aside class="rank-panel" aria-labelledby="rank-heading">
      ${sectionHead('rank-heading', 'star', 'Top rated', seeAll('#catalog?sort=score', 'Ranking'))}
      ${rankList()}
    </aside>
  </div>
  <section class="home-section" aria-labelledby="films-heading">
    ${sectionHead('films-heading', 'film', 'Movie night', seeAll('#movies', 'All films'))}
    <div class="film-grid">${films.map((t) => `<a class="film-card film-${t.id}" href="#title-${t.id}">
      ${t.banner ? `<img src="./assets/film-${t.id}.webp" loading="lazy" decoding="async" alt="">` : ''}
      <span><b>${escape(t.name)}</b><small>${t.year} · ${t.duration} min</small></span>
    </a>`).join('')}</div>
  </section>
  <section class="home-section watch-band" aria-labelledby="watch-band-title">
    <div>
      <p class="eyebrow"><i></i>WATCH PARTY</p>
      <h2 id="watch-band-title">Let's watch together.</h2>
      <p>Start a room in the Windows app and share the code with your friends.</p>
      <a class="btn primary" href="#party">${icon('users')} Watch Party</a>
    </div>
    <div class="watch-emblem" aria-hidden="true">${icon('play')}</div>
  </section>
  <section class="home-section" aria-labelledby="genres-home-heading">
    ${sectionHead('genres-home-heading', 'grid', 'Browse by genre', seeAll('#genres', 'All genres'))}
    <div class="genre-grid">${['action', 'fantasy', 'adventure', 'romance'].map(genreTile).join('')}</div>
  </section>`;
}

const option = (value, label, selected) => `<option value="${value}"${value === selected ? ' selected' : ''}>${label}</option>`;
const select = (name, label, options) => `<label class="field">
  <span>${label}</span><span class="select-wrap"><select name="${name}">${options}</select>${icon('down')}</span>
</label>`;

export function catalogView(filters) {
  const kindOptions = option('', 'All titles', filters.type) + Object.entries(kinds)
    .map(([key, label]) => option(key, label, filters.type)).join('');
  const genreOptions = option('', 'All genres', filters.genre) + genreKeys
    .map((key) => option(key, genres[key], filters.genre)).join('');
  return `${pageHead('DISCOVER', 'Catalog', 'Explore series and films by genre, name, or score.')}
    <form class="filters" id="catalog-filters" role="search" aria-label="Catalog filters">
      <label class="field filter-query"><span>Search catalog</span><span class="input-wrap">
        ${icon('search')}<input type="search" maxlength="80" name="q" placeholder="Anime name, genre or year" value="${escape(filters.q)}">
      </span></label>
      ${select('type', 'Type', kindOptions)}
      ${select('genre', 'Genre', genreOptions)}
      ${select('sort', 'Sort', Object.entries(orders).map(([key, [label]]) => option(key, label, filters.sort)).join(''))}
    </form>
    <div class="results-bar">
      <span id="result-count" aria-live="polite"></span>
      <div class="result-actions">
        <button type="button" class="text-link" id="clear-filters">Clear filters</button>
        <button type="button" class="btn secondary surprise" id="surprise" hidden>${icon('dice')} Surprise me</button>
      </div>
    </div>
    <div id="catalog-results"></div>`;
}

export function genresView() {
  return `${pageHead('BROWSE THE CATALOG', 'Genres')}
  <div class="genre-grid genre-directory">${genreKeys.map(genreTile).join('')}</div>`;
}

export function titleView(t, state) {
  const related = titles.filter((v) => v.id !== t.id && v.genres.some((key) => t.genres.includes(key))).slice(0, 5);
  const watched = state.watched.includes(t.id);
  return `<article class="detail">
    <div class="detail-top${t.banner ? ' has-banner' : ''}">
      ${t.banner ? `<img class="detail-banner" src="${t.banner}" alt="" decoding="async">` : ''}
      <div class="detail-bg"></div>
      <div class="detail-content">
        <div class="detail-cover">${artwork(t, { eager: true })}</div>
        <div class="detail-copy">
          <a href="#catalog" class="text-link breadcrumb">Catalog</a>
          <h1 lang="en">${escape(t.name)}</h1>
          <div class="hero-meta">
            <span class="hero-score">${icon('star')}${scoreText(t)}</span><i></i>
            <span>${t.year}</span><i></i><span>${kinds[t.kind]}</span>
            <i></i><span>${t.duration} min${t.kind === 'series' ? ' / episode' : ''}</span>
          </div>
          <p>${escape(t.description)}</p>
          <div class="tags">${t.genres.map((key) => `<a href="#genre-${key}">${genres[key]}</a>`).join('')}</div>
          <div class="actions">
            <button type="button" class="btn primary" data-watch="${t.id}">${icon('play')} Watch in app</button>
            ${saveButton(t, state.list.includes(t.id))}
          </div>
          <div class="detail-tools">
            <button type="button" class="text-link watched-toggle" data-watched="${t.id}" aria-pressed="${watched}" aria-label="Watched">${icon(watched ? 'check' : 'clock')}<span>${watched ? 'Marked as watched' : 'Mark as watched'}</span></button>
            <button class="text-link" type="button" data-create>${icon('users')} Watch Party</button>
          </div>
          <a class="credit-link" href="https://anilist.co/anime/${t.anilist}/" rel="noreferrer noopener" target="_blank">AniList entry</a>
        </div>
      </div>
    </div>
  </article>
  ${related.length ? `<section class="home-section" aria-labelledby="related-heading">
    ${sectionHead('related-heading', 'spark', 'Similar titles')}${grid(related, state)}
  </section>` : ''}`;
}

export function libraryView(state, active) {
  const tabs = [
    ['list', 'My List', state.list.length],
    ['history', 'Watched', state.watched.length],
    ['requests', 'Open requests', state.hist.length],
  ];
  const data = {
    list: [state.list, 'bookmark', 'Your list is empty', 'Start with the “Add to my list” button on a title you like.'],
    history: [state.watched, 'check', 'Collect the titles you watched here', 'Use “Mark as watched” on a title page to keep your history.'],
    requests: [state.hist, 'clock', 'No open requests yet', 'Find the watch requests you sent to the Windows app here.'],
  };
  const [ids, symbol, heading, hint] = data[active];
  return `${pageHead('PERSONAL ARCHIVE', 'My Library', 'Your list and history are stored in this browser.')}
    <nav class="sub-nav" aria-label="Library">
      ${tabs.map(([route, label, count]) => `<a href="#${route}" ${active === route ? 'aria-current="page"' : ''}>${label}<span>${count}</span></a>`).join('')}
    </nav>
    ${active === 'requests' && ids.length ? '<p class="inline-note">These records show open requests sent from the browser. You can also mark watched titles separately.</p>' : ''}
    ${ids.length ? grid(ids.map(getTitle), state) : emptyState(symbol, heading, hint, CTA)}`;
}

export const joinForm = () => `<form id="join-form" class="join-form" novalidate>
  <label class="field"><span>Room code</span>
    <input id="room-code" name="code" type="text" maxlength="12" spellcheck="false" autocapitalize="characters" autocomplete="off" placeholder="5 characters" aria-describedby="room-hint room-error">
  </label>
  <p id="room-hint" class="hint">5 characters made of letters and numbers.</p>
  <p id="room-error" class="field-error" role="alert" hidden></p>
  <button class="btn primary" type="submit">${icon('ticket')} Join room</button>
</form>`;

export function partyView() {
  return `${pageHead('YUNO WATCH FOR WINDOWS', 'Watch Party', 'To watch anime with your friends in the same room, open the Yuno Watch Windows app.')}
    <div class="party-layout">
      <section class="party-lead">
        <div class="party-art" aria-hidden="true">
          <img src="./assets/banner-9.webp" alt="">
          <div class="party-orbit"><span>${icon('users')}</span></div>
        </div>
        <div class="party-copy">
          <h2>Start a room</h2>
          <p>Create the room in the Windows app. Share the code the app gives you with your friends.</p>
          <div class="actions">
            <button class="btn primary" type="button" data-create>${icon('plus')} Create room</button>
            <a class="btn secondary" href="#app">${icon('monitor')} Windows app</a>
          </div>
        </div>
      </section>
      <section class="surface join-card">
        <span class="feature-icon">${icon('users')}</span>
        <h2>Join with a code</h2><p>Enter the room code your friend shared.</p>
        ${joinForm()}
      </section>
    </div>`;
}

export const installSlot = () => `<div data-install-slot class="install-slot" aria-live="polite">
  <button type="button" class="btn secondary" disabled>${icon('download')} Checking installer</button>
</div>`;

export function desktopView() {
  return `<div class="app-layout">
    <div>
      ${pageHead('DESKTOP APP', 'Yuno Watch<br>for Windows', 'Open titles in the Windows app, create a Watch Party room, or join with a friend’s code.')}
      ${installSlot()}
      <a class="text-link app-party" href="#party">${icon('users')} Watch Party page</a>
    </div>
    <div class="app-art" aria-hidden="true">
      <div class="app-screen">
        <div class="app-chrome"><img src="./assets/mark.svg" alt="" width="20" height="20"> Yuno Watch <i></i><i></i></div>
        <div class="app-screen-image"><img src="./assets/hero-1.webp" alt=""></div>
      </div>
      <span class="windows-emblem">${icon('windows')}</span>
    </div>
  </div>
  <div class="app-steps">
    <section class="surface"><span class="feature-icon">${icon('download')}</span><h2>Install</h2><p>If the installer is available, open it on Windows and complete the setup steps.</p></section>
    <section class="surface"><span class="feature-icon">${icon('play')}</span><h2>Open content</h2><p>On a title page, choose “Watch in app” and approve the browser's open request.</p></section>
    <section class="surface"><span class="feature-icon">${icon('users')}</span><h2>Watch together</h2><p>Create a room in Watch Party or join with an invite code.</p></section>
  </div>`;
}

export function profileView(state) {
  return `${pageHead('IN THIS BROWSER', 'Profile and backups')}
    <div class="profile-grid">
      <section class="surface">
        <h2>Display name</h2><p>This name appears only in the Yuno Watch profile in this browser.</p>
        <form id="profile-form" class="profile-form">
          <label class="field"><span>Name</span><input name="name" maxlength="24" value="${escape(state.u)}" placeholder="Guest" autocomplete="off"></label>
          <button class="btn primary" type="submit">${icon('check')} Save</button>
        </form>
      </section>
      <section class="surface">
        <h2>Library backup</h2><p>Save your list and history to a JSON file. When a backup is imported, it merges with your current library.</p>
        <div class="actions">
          <a class="btn secondary" id="export-backup" download="yuno-watch-backup.json">${icon('download')} Download backup</a>
          <button class="btn secondary" type="button" id="import-backup">${icon('folder')} Import from file</button>
          <input type="file" id="backup-file" accept=".json,application/json" aria-label="Yuno Watch JSON backup" hidden>
        </div>
        <p id="backup-status" class="inline-note" role="status"></p>
      </section>
    </div>`;
}

export const notFoundView = () => `<div class="not-found">
  ${pageHead('404', 'This page was not found.', 'Return to the catalog and discover another title.')}
  ${CTA}</div>`;
