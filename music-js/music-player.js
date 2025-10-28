// music-player.js - genre filter and cards rendering (Musik-Projekt)

export async function loadMusic() {
  // JSON liegt in Musik-Projekt/music-data
  // Hinweis: Dateiname ist music-player.json (nicht music-music.json)
  const res = await fetch('./Musik-Projekt/music-data/music-player.json');
  if (!res.ok) throw new Error('Failed to load music');
  return res.json();
}

// Optional: Bilder-Index laden; fehlt die Datei, liefern wir ein leeres Objekt
let IMAGES_INDEX = {};
async function loadImagesIndex() {
  try {
    const res = await fetch('./Musik-Projekt/music-data/music-images.json');
    if (!res.ok) return {};
    const data = await res.json();
    return data && typeof data === 'object' ? data : {};
  } catch {
    return {};
  }
}

// Mappt alte './assets/...' Pfade auf die neue Struktur './Musik-Projekt/music-assets/...'
function mapAudioPath(p) {
  if (!p) return p;
  if (p.startsWith('./assets/')) {
    return p.replace(/^\.\/assets\//, './Musik-Projekt/music-assets/');
  }
  return p;
}

function getSelectedGenres() {
  try { return JSON.parse(localStorage.getItem('selectedGenres') || '[]'); } catch { return []; }
}

function setSelectedGenres(arr) {
  localStorage.setItem('selectedGenres', JSON.stringify(arr));
}

function collectCheckedGenres() {
  const left = document.querySelector('aside.left');
  if (!left) return [];
  return Array.from(left.querySelectorAll('input[type="checkbox"]:checked')).map(c => c.name);
}

function syncSidebarFromStorage() {
  const selected = new Set(getSelectedGenres());
  const left = document.querySelector('aside.left');
  if (!left) return;
  left.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.checked = selected.has(cb.name);
  });
}

// Hilfsfunktion: Zeichenkette in slug umwandeln (für Dateinamen robust)
function slugify(str) {
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Akzente entfernen
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Aus song.path passende Bilder unter Musik-Projekt ableiten (moods-images/<mood>-imgs)
function stripParens(s) {
  return String(s)
    .replace(/\s*\([^)]*\)\s*/g, ' ') // Inhalte in Klammern entfernen
    .replace(/\s{2,}/g, ' ')            // doppelte Leerzeichen reduzieren
    .trim();
}

function normalizeCodeTail(s) {
  // Am Ende auftretende Varianten wie "cl-11 -", "cl-7 ", "cl . 20" auf "cl-11" normieren
  return String(s)
    // Punkte oder Leerzeichen zwischen Präfix und Zahl zulassen
    .replace(/(\b(?:co|cl))\s*[\.-]?\s*(\d+)\s*(?:[-\s]*)?$/i, (_, p, n) => `${p.toLowerCase()}-${n}`)
    .trim();
}

function deriveImageCandidates(song) {
  const audioPath = mapAudioPath(song.path || '');
  // Erwartet: .../moods/<mood>/<file>.mp3 (führende ./ optional)
  const moodMatch = (audioPath || song.path || '').match(/\/moods\/([^/]+)\//i);
  const mood = moodMatch ? moodMatch[1] : 'moods';
  const rawBase = (song.path || '').split('/').pop()?.replace(/\.[^.]+$/, '') || '';
  const fileBase = normalizeCodeTail(rawBase);
  const paren = stripParens(fileBase);
  const swapCommaToDash = fileBase.replace(/,\s+/g, ' - ');
  const swapDashToComma = fileBase.replace(/\s+-\s+/g, ', ');
  const loose = paren
    .replace(/[–—-]/g, ' ') // Bindestriche/Geviert-/Halbgeviertstriche entfernen
    .replace(/,/g, '')      // Kommata entfernen
    .replace(/\s{2,}/g, ' ')
    .trim();
  const variantsRaw = [
    fileBase,
    fileBase.toLowerCase(),
    paren,
    paren.toLowerCase(),
    swapCommaToDash,
    swapCommaToDash.toLowerCase(),
    swapDashToComma,
    swapDashToComma.toLowerCase(),
    loose,
    loose.toLowerCase(),
  ];
  // Exakte Duplikate entfernen (Case-sensitiv, damit Groß-/Kleinschreibungs-Varianten erhalten bleiben)
  const seen = new Set();
  const variants = variantsRaw.filter(v => {
    if (!v) return false;
    const key = v; // nicht toLowerCase(), um z.B. "All I Need" vs. "all i need" beide zuzulassen
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  // Unterstütze mehrere Endungen und Groß-/Kleinschreibung
  const exts = ['avif', 'webp', 'jpg', 'jpeg', 'png', 'AVIF', 'WEBP', 'JPG', 'JPEG', 'PNG'];
  const dir = `./Musik-Projekt/music-assets/pics/moods-images/${mood}-imgs/`;
  const make = (suffix) => {
    const out = [];
    for (const name of variants) {
      for (const ext of exts) {
        out.push(`${dir}${name}${suffix}.${ext}`);
      }
    }
    return out;
  };
  return {
    cover: make('-1'),
    artist: make('-2'),
  };
}

// Bildquellen ermitteln: Priorität 1 = images.json, sonst Fallback aus Pfad ableiten
function getImageSourcesForSong(song) {
  const entry = IMAGES_INDEX && (
    IMAGES_INDEX[song.path] ||
    IMAGES_INDEX[mapAudioPath(song.path || '')] ||
    IMAGES_INDEX[slugify(song.path || '')] ||
    IMAGES_INDEX[slugify(mapAudioPath(song.path || ''))]
  );
  const toArr = (v) => Array.isArray(v) ? v : (v ? [v] : []);
  if (entry) {
    if (Array.isArray(entry)) {
      return { cover: toArr(entry[0]).filter(Boolean), artist: toArr(entry[1]).filter(Boolean) };
    }
    if (typeof entry === 'object') {
      return { cover: toArr(entry.cover).filter(Boolean), artist: toArr(entry.artist).filter(Boolean) };
    }
  }
  return deriveImageCandidates(song);
}

// Kandidatenquellen nacheinander testen (mit onerror-Fallback)
function attachCandidates(img, candidates, onExhausted) {
  const list = (candidates || []).map(s => encodeURI(String(s)));
  let i = 0;
  const tryNext = () => {
    if (i >= list.length) {
      img.dataset.failed = '1';
      if (typeof onExhausted === 'function') onExhausted();
      return;
    }
    img.src = list[i++];
  };
  img.onerror = tryNext;
  tryNext();
}

// Erstellt den Media-Container mit bis zu 2 Bildern (Cover zuerst, dann Künstler). Toggle per Klick/Enter/Space.
function buildCardMedia(song) {
  const { cover, artist } = getImageSourcesForSong(song);
  const hasAny = (cover && cover.length) || (artist && artist.length);
  if (!hasAny) return null;

  const media = document.createElement('div');
  media.className = 'card_media';

  const stack = document.createElement('div');
  stack.className = 'media_stack';
  stack.setAttribute('role', 'button');
  stack.setAttribute('tabindex', '0');
  stack.setAttribute('aria-pressed', 'false');
  stack.setAttribute('aria-label', 'Toggle image');

  const img1 = document.createElement('img');
  img1.className = 'media_img is-visible';
  img1.loading = 'lazy';
  img1.decoding = 'async';
  img1.alt = `${song.title} — ${song.artist} (Cover)`;
  let failedCount = 0;
  const onFail = () => { failedCount += 1; maybeRemove(); };
  function maybeRemove() {
    if (failedCount >= 2) {
      // beide Bilder fehlgeschlagen -> gesamten Media-Block entfernen
      media.remove();
    }
  }
  attachCandidates(img1, cover && cover.length ? cover : artist, onFail);

  const img2 = document.createElement('img');
  img2.className = 'media_img';
  img2.loading = 'lazy';
  img2.decoding = 'async';
  img2.alt = `${song.title} — ${song.artist} (Artist)`;
  attachCandidates(img2, artist && artist.length ? artist : cover, onFail);

  stack.appendChild(img1);
  stack.appendChild(img2);
  media.appendChild(stack);

  // Toggle nur aktiv, wenn beide Bilder erfolgreich geladen sind
  function canToggle() {
    return img1.dataset.failed !== '1' && img2.dataset.failed !== '1';
  }
  function toggle() {
    if (!canToggle()) return;
    const activeSecond = img2.classList.toggle('is-visible');
    img1.classList.toggle('is-visible', !activeSecond);
    stack.setAttribute('aria-pressed', String(activeSecond));
  }
  stack.addEventListener('click', (e) => { e.preventDefault(); toggle(); });
  stack.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
  });

  return media;
}

function createCard(song) {
  const card = document.createElement('article');
  card.className = 'card fade-in';
  const media = buildCardMedia(song);

  const body = document.createElement('div');
  body.className = 'card_body';
  body.innerHTML = `
    <h3 class="card_title">${song.title}</h3>
    <p class="card_meta">${song.artist}</p>
    <div class="card_player">
      <audio controls preload="metadata">
        <source src="${mapAudioPath(song.path)}" type="audio/mpeg" />
        Ihr Browser unterstützt dieses Audioformat nicht.
      </audio>
    </div>
    <div class="card_views" aria-live="polite"></div>`;

  if (media) card.appendChild(media);
  card.appendChild(body);

  // Nur Views initialisieren (keine Karten-Bewertung im Minimalprojekt)
  setupCardInteractions(card, song);
  return card;
}

// ---------------------------
// Views (localStorage)
// ---------------------------
function loadViewCounts() {
  try { return JSON.parse(localStorage.getItem('views:global') || '{}'); }
  catch { return {}; }
}
function saveViewCounts(map) {
  localStorage.setItem('views:global', JSON.stringify(map || {}));
}
function getViewCount(songKey) {
  const map = loadViewCounts();
  return Number(map[songKey] || 0);
}
function incViewCount(songKey) {
  const map = loadViewCounts();
  map[songKey] = Number(map[songKey] || 0) + 1;
  saveViewCounts(map);
  return map[songKey];
}

function setupCardInteractions(card, song) {
  const songKey = song.path || `${song.title}__${song.artist}`;

  // Views anzeigen und beim Play erhöhen
  const viewsEl = card.querySelector('.card_views');
  if (viewsEl) {
    const current = getViewCount(songKey);
    viewsEl.textContent = `${current} Views`;
  }
  const audio = card.querySelector('audio');
  if (audio) {
    const onPlay = () => {
      const v = incViewCount(songKey);
      if (viewsEl) viewsEl.textContent = `${v} Views`;
    };
    audio.addEventListener('play', onPlay, { once: false });
  }
}

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

// Session-Order: Merkt sich die zufällige Reihenfolge bis zum Schließen/Neuladen
function getSessionOrder(key) {
  try { return JSON.parse(sessionStorage.getItem(key) || 'null'); } catch { return null; }
}
function setSessionOrder(key, order) {
  sessionStorage.setItem(key, JSON.stringify(order));
}
function getOrderedItems(contextKey, items, shuffleRequested) {
  const key = `order:${contextKey}`;
  let order = getSessionOrder(key);
  if (!order) {
    const indices = items.map((_, i) => i);
    if (shuffleRequested) indices.sort(() => Math.random() - 0.5);
    setSessionOrder(key, indices);
    order = indices;
  }
  return order.map(i => items[i]).filter(Boolean);
}

function renderRow(container, rowItems) {
  const pagesData = chunk(rowItems, 5); // Array<Array<song>>

  const row = document.createElement('div');
  row.className = 'cards-row';
  row.dataset.page = '0'; // aktuelle Seite als Index

  // Seiten-Elemente erstellen
  const pageEls = pagesData.map((items, idx) => {
    const pageEl = document.createElement('div');
    pageEl.className = `cards-page page-${idx}`;
    items.forEach(s => pageEl.appendChild(createCard(s)));
    row.appendChild(pageEl);
    return pageEl;
  });

  // Navigations-Buttons
  const btnPrev = document.createElement('button');
  btnPrev.className = 'row-btn row-btn-left';
  btnPrev.setAttribute('aria-label', 'Previous');
  btnPrev.innerHTML = '&#9664;';

  const btnNext = document.createElement('button');
  btnNext.className = 'row-btn row-btn-right';
  btnNext.setAttribute('aria-label', 'Next');
  btnNext.innerHTML = '&#9654;';

  function updateView() {
    const current = Math.max(0, Math.min(Number(row.dataset.page) || 0, Math.max(0, pageEls.length - 1)));
    const last = pageEls.length - 1;
    row.dataset.page = String(current);

    // Sichtbare Seite umschalten
    pageEls.forEach((el, i) => {
      el.style.display = i === current ? 'grid' : 'none';
    });

    const singlePage = last <= 0;
    // Accessibility: Buttons deaktivieren, wenn nicht nutzbar
    btnPrev.disabled = singlePage || current === 0;
    btnNext.disabled = singlePage || current === last;
    btnPrev.classList.toggle('is-disabled', btnPrev.disabled);
    btnNext.classList.toggle('is-disabled', btnNext.disabled);

    // Sichtbarkeit: Buttons nur anzeigen, wenn die Richtung möglich ist
    if (singlePage) {
      btnPrev.style.display = 'none';
      btnNext.style.display = 'none';
    } else if (current === 0) {
      btnPrev.style.display = 'none';
      btnNext.style.display = '';
    } else if (current === last) {
      btnPrev.style.display = '';
      btnNext.style.display = 'none';
    } else {
      // Mitte: beide Richtungen möglich
      btnPrev.style.display = '';
      btnNext.style.display = '';
    }
  }

  btnPrev.addEventListener('click', () => {
    const current = Number(row.dataset.page) || 0;
    if (current > 0) {
      row.dataset.page = String(current - 1);
      updateView();
    }
  });
  btnNext.addEventListener('click', () => {
    const current = Number(row.dataset.page) || 0;
    const last = Math.max(0, pageEls.length - 1);
    if (current < last) {
      row.dataset.page = String(current + 1);
      updateView();
    }
  });

  // Buttons vor/nach die Seiten einfügen
  row.appendChild(btnPrev);
  // Seiten sind bereits hinzugefügt
  row.appendChild(btnNext);

  container.appendChild(row);
  updateView();
}

function renderAsRows(container, items, { shuffle = false } = {}) {
  const list = [...items];
  const rows = chunk(list, 10);
  rows.forEach(r => renderRow(container, r));
}

export async function renderSelectedMusic() {
  const mount = document.getElementById('content');
  if (!mount) return;

  // Clear the main content area once before rendering.
  mount.innerHTML = '';

  // Musik und (optional) Bilder-Index parallel laden
  const [music, images] = await Promise.all([
    loadMusic(),
    loadImagesIndex(),
  ]);
  IMAGES_INDEX = images || {};
  const selected = getSelectedGenres();
  let items = [];

  if (selected.length === 0) {
    // If nothing is selected, show all songs in random order.
    for (const genre in music) {
      items = items.concat(music[genre]);
    }
    const ordered = getOrderedItems('all', items, true);
    renderAsRows(mount, ordered, { shuffle: false });
  } else {
    // If genres are selected, show them grouped and ordered.
    selected.forEach(genre => {
      if (music[genre]) {
        const genreTitle = document.createElement('h2');
        genreTitle.className = 'genre-title';
        genreTitle.textContent = genre.charAt(0).toUpperCase() + genre.slice(1);
        mount.appendChild(genreTitle);

        // Keep per-genre order stable within the session (no shuffle by default)
        const orderedGenre = getOrderedItems(`genre:${genre}`, music[genre], false);
        renderAsRows(mount, orderedGenre, { shuffle: false });
      }
    });
  }
}

function attachSidebarHandlers() {
  const left = document.querySelector('aside.left');
  if (!left) return;
  left.addEventListener('change', async (e) => {
    if (e.target.matches('input[type="checkbox"]')) {
      const genres = collectCheckedGenres();
      setSelectedGenres(genres);
      await renderSelectedMusic();
    }
  });
}

// KLICK- Event_Funktion für Genres in der Sidebar
function initGenreToggles() {
  const sections = document.querySelectorAll('aside.left .genre-section');
  sections.forEach((sec) => {
    const header = sec.querySelector(':scope > h2');
    const list = sec.querySelector(':scope > .genre-list');
    if (!header || !list) return;

    // Start: ist zugeklappt und keine Inline-Display-Styles (damit CSS steuert)
    sec.classList.remove('is-open');
    list.style.display = '';

    // Zugänglichkeit
    header.setAttribute('role', 'button');
    header.setAttribute('tabindex', '0');
    header.setAttribute('aria-expanded', 'false');

    const toggle = () => {
      const open = sec.classList.toggle('is-open');
      header.setAttribute('aria-expanded', String(open));
    };

    header.addEventListener('click', toggle);
    header.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });
}

// Initialize music functionality
export function initMusic() {
  syncSidebarFromStorage();
  attachSidebarHandlers();
  initGenreToggles();
  // Initial render is now handled by the router in music-main.js
}