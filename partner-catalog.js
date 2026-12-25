(() => {
  const grid = document.querySelector('#gameGrid');
  const button = document.querySelector('#loadPartnerGames');
  const status = document.querySelector('#partnerStatus');
  if (!grid || !button) return;

  let loading = false;
  let loaded = false;

  async function loadPartnerCatalog() {
    if (loading || loaded) return;
    loading = true;
    button.disabled = true;
    button.textContent = 'Loading partner games…';
    if (status) {
      status.hidden = false;
      status.textContent = 'Loading partner games to mix into the arcade catalogue…';
    }

    try {
      const response = await fetch('playgama-games.json');
      if (!response.ok) throw new Error('Partner game catalog could not be downloaded.');
      const games = await response.json();
      if (!Array.isArray(games)) throw new Error('Partner game catalog has an unexpected format.');

      const fragment = document.createDocumentFragment();
      let added = 0;
      games.forEach(game => {
        if (!game || game.id == null || !game.title || !game.gameURL) return;
        const card = document.createElement('a');
        card.className = 'game-card partner-game-card';
        card.dataset.title = String(game.title);
        card.href = 'arcade-player.html?partner=' + encodeURIComponent(String(game.id));
        card.dataset.name = String(game.title) + ' ' + (Array.isArray(game.genres) ? game.genres.join(' ') : '');
        card.dataset.categories = (Array.isArray(game.genres) ? game.genres : []).slice(0, 5).join(' ').toLowerCase();

        const art = document.createElement('div');
        art.className = 'game-art partner-game-art';
        const image = document.createElement('img');
        image.alt = '';
        image.loading = 'lazy';
        image.decoding = 'async';
        if (typeof game.image === 'string' && game.image.startsWith('https://')) image.dataset.src = game.image;
        else image.alt = 'Game artwork unavailable';
        art.append(image);

        const copy = document.createElement('div');
        copy.className = 'game-card-copy';
        const category = document.createElement('span');
        category.className = 'game-category';
        category.textContent = 'THIRD-PARTY PARTNER GAME';
        const title = document.createElement('span');
        title.className = 'game-card-title';
        title.textContent = String(game.title);
        const description = document.createElement('span');
        description.className = 'game-card-meta';
        description.textContent = String(game.description || 'Play this partner game through its provider.').replace(/\s+/g, ' ').slice(0, 155);
        const play = document.createElement('span');
        play.className = 'play-link';
        play.textContent = 'Play partner game ↗';
        copy.append(category, title, description, play);
        card.append(art, copy);
        fragment.append(card);
        added++;
      });

      grid.append(fragment);
      loaded = true;
      button.hidden = true;
      document.dispatchEvent(new CustomEvent('arcade:catalog-updated', { detail: { cards: [...grid.querySelectorAll('.partner-game-card')] } }));
      if (status) status.textContent = added + ' third-party partner games are now mixed with GameBox originals and mini-games.';
    } catch (error) {
      console.error('Partner catalog failed to load:', error);
      button.disabled = false;
      button.textContent = 'Retry loading partner games';
      if (status) status.textContent = 'Partner games could not be loaded right now. Your original GameBox games are still available; please try again.';
    } finally {
      loading = false;
    }
  }

  button.addEventListener('click', loadPartnerCatalog);
  loadPartnerCatalog();
})();
