(() => {
  const grid = document.querySelector('#gameGrid');
  if (!grid) return;

  const search = document.querySelector('#gameSearch');
  const clear = document.querySelector('#clearSearch');
  const filters = [...document.querySelectorAll('[data-filter]')];
  const collectionFilters = [...document.querySelectorAll('[data-collection]')];
  const count = document.querySelector('#resultCount');
  const empty = document.querySelector('#emptyState');
  const allCount = document.querySelector('[data-filter="all"] span');
  const scrollSentinel = document.querySelector('#gameScrollSentinel');
  const pageSize = 24;
  let visibleLimit = pageSize;
  let active = 'all';
  const entries = [];
  const knownCards = new WeakSet();
  const storageKey = 'gamebox-feedback-v1';
  let collection = 'all';
  let library = {};
  try { library = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch {}
  try {
    const previous = JSON.parse(localStorage.getItem('gamebox-library-v1') || '{}') || {};
    for (const [route, saved] of Object.entries(previous)) {
      const params = new URL(route, location.href).searchParams;
      const key = params.has('partner') ? `partner:${params.get('partner')}` : params.has('mini') ? `mini:${params.get('mini')}` : `game:${params.get('game')}`;
      if (!params.has('game') && !params.has('mini') && !params.has('partner')) continue;
      const current = library[key] || {};
      if (!current.vote && saved.reaction) current.vote = saved.reaction;
      if (current.favorite === undefined && saved.favorite) current.favorite = true;
      library[key] = current;
    }
    localStorage.setItem(storageKey, JSON.stringify(library));
  } catch {}

  function addCard(card) {
    if (!(card instanceof HTMLElement) || !card.classList.contains('game-card') || knownCards.has(card)) return;
    knownCards.add(card);

    const title = card.dataset.title || card.querySelector('.game-card-title')?.textContent.trim() || (card.dataset.name || 'Game').split(/\s+/).slice(0, 5).join(' ');
    card.dataset.title = title;
    card.setAttribute('aria-label', `Play ${title}`);
    const cardUrl = new URL(card.getAttribute('href') || '', location.href);
    const params = new URLSearchParams(cardUrl.search);
    const key = params.has('partner')
      ? `partner:${params.get('partner')}`
      : params.has('mini')
      ? `mini:${params.get('mini')}`
      : `game:${params.get('game') || title}`;
    card.dataset.gameId = key;

    const tile = document.createElement('article');
    tile.className = 'game-tile';
    tile.dataset.gameId = key;
    tile.dataset.title = title;
    tile.append(card);
    tile.remove();

    const play = card.querySelector('.game-card-copy .play-link');
    if (play) play.setAttribute('aria-label', `Play ${title}`);
    entries.push({ card, tile, title, partner: card.classList.contains('partner-game-card') });
  }

  function syncTile(entry) {
    let reactions = entry.tile.querySelector('.game-reactions');
    if (!reactions) {
      reactions = document.createElement('div');
      reactions.className = 'game-reactions';
      reactions.setAttribute('aria-label', `${entry.title} feedback`);
      for (const [kind, label, icon] of [['like', 'Like', '👍'], ['dislike', 'Dislike', '👎'], ['favorite', 'Add to favorites', '☆']]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `reaction-button reaction-${kind}`;
        button.dataset.reaction = kind;
        button.textContent = icon;
        button.setAttribute('aria-label', `${label}: ${entry.title}`);
        button.title = `${label}: ${entry.title}`;
        reactions.append(button);
      }
      entry.tile.append(reactions);
    }
    const saved = library[entry.card.dataset.gameId] || {};
    reactions.querySelector('.reaction-like')?.setAttribute('aria-pressed', String(saved.vote === 'like'));
    reactions.querySelector('.reaction-dislike')?.setAttribute('aria-pressed', String(saved.vote === 'dislike'));
    const favorite = reactions.querySelector('.reaction-favorite');
    if (favorite) {
      favorite.setAttribute('aria-pressed', String(Boolean(saved.favorite)));
      favorite.textContent = saved.favorite ? '★' : '☆';
    }
  }

  function collectCards(event) {
    const announced = event?.detail?.cards;
    if (Array.isArray(announced)) announced.forEach(addCard);
    [...grid.querySelectorAll('.game-card')].forEach(addCard);
    const originals = entries.filter(entry => !entry.partner);
    const partners = entries.filter(entry => entry.partner);
    const ordered = [];
    for (let i = 0; i < Math.max(originals.length, partners.length); i++) {
      if (originals[i]) ordered.push(originals[i]);
      if (partners[i]) ordered.push(partners[i]);
    }
    entries.splice(0, entries.length, ...ordered);
    visibleLimit = pageSize;
    update();
  }

  function matches(entry) {
    const query = search.value.trim().toLowerCase();
    const terms = `${entry.card.dataset.name || ''} ${entry.title} ${entry.card.dataset.categories || ''}`.toLowerCase();
    if (query && !terms.includes(query)) return false;
    if (active !== 'all' && !(entry.card.dataset.categories || '').split(' ').includes(active)) return false;
    const saved = library[entry.card.dataset.gameId] || {};
    if (collection === 'liked') return saved.vote === 'like';
    if (collection === 'disliked') return saved.vote === 'dislike';
    if (collection === 'favorites') return Boolean(saved.favorite);
    return true;
  }

  function update() {
    const visible = entries.filter(matches);
    const shown = visible.slice(0, visibleLimit);
    grid.replaceChildren();
    const adPositions = new Set([36, 84, 136]);
    shown.forEach((entry, index) => {
      syncTile(entry);
      grid.append(entry.tile);
      entry.card.querySelectorAll('img[data-src]').forEach(image => {
        image.src = image.dataset.src;
        image.removeAttribute('data-src');
      });
      if (adPositions.has(index + 1)) {
        const ad = document.createElement('aside');
        ad.className = 'catalog-ad-tile';
        ad.setAttribute('aria-label', 'Advertisement');
        ad.innerHTML = '<div class="ad-slot catalog-ad-slot" data-ad-placement="catalog-inline"><span>ADVERTISEMENT</span></div>';
        ad.hidden = visible.length < 24;
        grid.append(ad);
      }
    });
    if (allCount) allCount.textContent = String(entries.length);
    count.textContent = `${visible.length} ${visible.length === 1 ? 'game' : 'games'}`;
    empty.hidden = visible.length !== 0;
    clear.hidden = search.value.trim().length === 0;
  }

  grid.addEventListener('click', event => {
    const button = event.target.closest('.reaction-button');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    const tile = button.closest('.game-tile');
    const key = tile?.dataset.gameId;
    if (!key) return;
    const saved = library[key] || {};
    const kind = button.dataset.reaction;
    if (kind === 'favorite') saved.favorite = !saved.favorite;
    else saved.vote = saved.vote === kind ? '' : kind;
    library[key] = saved;
    try { localStorage.setItem(storageKey, JSON.stringify(library)); } catch {}
    const entry = entries.find(item => item.card.dataset.gameId === key);
    if (entry) syncTile(entry);
    update();
  });

  filters.forEach(button => button.addEventListener('click', () => {
    active = button.dataset.filter;
    filters.forEach(item => {
      const selected = item === button;
      item.classList.toggle('active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    visibleLimit = pageSize;
    update();
  }));
  collectionFilters.forEach(button => button.addEventListener('click', () => {
    collection = button.dataset.collection;
    collectionFilters.forEach(item => {
      const selected = item === button;
      item.classList.toggle('active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    visibleLimit = pageSize;
    update();
  }));
  search.addEventListener('input', () => { visibleLimit = pageSize; update(); });
  clear.addEventListener('click', () => { search.value = ''; search.focus(); visibleLimit = pageSize; update(); });
  if ('IntersectionObserver' in window && scrollSentinel) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || visibleLimit >= entries.filter(matches).length) return;
      visibleLimit += pageSize;
      update();
    }, { rootMargin: '700px 0px' });
    observer.observe(scrollSentinel);
  } else if (scrollSentinel) {
    const revealOnScroll = () => {
      if (scrollSentinel.getBoundingClientRect().top > window.innerHeight + 700 || visibleLimit >= entries.filter(matches).length) return;
      visibleLimit += pageSize;
      update();
    };
    window.addEventListener('scroll', revealOnScroll, { passive: true });
  }
  document.addEventListener('arcade:catalog-updated', collectCards);
  collectCards();
})();
