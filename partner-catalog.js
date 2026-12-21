(() => {
  const grid = document.querySelector('#gameGrid');
  const status = document.querySelector('#partnerStatus');
  if (!grid) return;

  fetch('playgama-games.json')
    .then(response => {
      if (!response.ok) throw new Error('Partner game catalog could not be downloaded.');
      return response.json();
    })
    .then(games => {
      if (!Array.isArray(games)) throw new Error('Partner game catalog has an unexpected format.');
      const fragment = document.createDocumentFragment();
      games.forEach(game => {
        if (!game || game.id == null || !game.title || !game.gameURL) return;
        const card = document.createElement('a');
        card.className = 'game-card partner-game-card';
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
        category.textContent = 'PARTNER GAME';
        const title = document.createElement('span');
        title.className = 'game-card-title';
        title.textContent = String(game.title);
        const description = document.createElement('span');
        description.className = 'game-card-meta';
        description.textContent = String(game.description || 'Play this partner game in GameBox Arcade.').replace(/\s+/g, ' ').slice(0, 155);
        const play = document.createElement('span');
        play.className = 'play-link';
        play.textContent = 'Play game ↗';
        copy.append(category, title, description, play);
        card.append(art, copy);
        fragment.append(card);
      });
      grid.append(fragment);
      document.dispatchEvent(new CustomEvent('arcade:catalog-updated', { detail: { cards: [...grid.querySelectorAll('.partner-game-card')] } }));
      if (status) {
        status.hidden = false;
        status.textContent = games.length + ' third-party partner games are listed after the GameBox originals and mini-game variations.';
      }
    })
    .catch(error => {
      console.error('Partner catalog failed to load:', error);
      if (status) {
        status.hidden = false;
        status.textContent = 'Partner games could not be loaded right now. Please refresh the page or try again shortly.';
      }
    });
})();