(() => {
  const owned = [
    { id:'star-patrol', title:'Star Patrol', emoji:'🚀', a:'#3149ba', b:'#ed5fbd', categories:['action','arcade'] },
    { id:'prism-path', title:'Prism Path', emoji:'💎', a:'#35a7d0', b:'#8856df', categories:['puzzle'] },
    { id:'tower-builder', title:'Tower Builder', emoji:'🏗️', a:'#cf7a43', b:'#d9ba50', categories:['arcade','puzzle'] },
    { id:'block-workshop', title:'Block Workshop', emoji:'🧩', a:'#7352cd', b:'#d15da3', categories:['puzzle','arcade'] },
    { id:'snake-run', title:'Snake Run', emoji:'🐍', a:'#26864a', b:'#a6c94e', categories:['arcade'] },
    { id:'bubble-burst', title:'Bubble Burst', emoji:'🫧', a:'#3695d2', b:'#b264db', categories:['puzzle','arcade'] },
    { id:'fruit-swipe', title:'Fruit Swipe', emoji:'🍉', a:'#e55155', b:'#f2a346', categories:['action','arcade'] },
    { id:'tic-tac-toe', title:'Tic Tac Trio', emoji:'⭕', a:'#3975ca', b:'#7c5bd2', categories:['puzzle'] },
    { id:'territory-trail', title:'Territory Trail', emoji:'🗺️', a:'#258b86', b:'#59bd74', categories:['action','puzzle'] },
    { id:'firefly-frenzy', title:'Firefly Frenzy', emoji:'✨', a:'#203d68', b:'#53a890', categories:['action','arcade'] },
    { id:'turbo-drift', title:'Turbo Drift', emoji:'🏎️', a:'#173b55', b:'#ff765d', categories:['sports','arcade'] },
    { id:'desi-dialogue-duel', title:'Desi Dialogue Duel', emoji:'🎭', a:'#421c58', b:'#e6528c', categories:['arcade','puzzle','brain'] },
    { id:'streetlight-switch', title:'Streetlight Switch', emoji:'💡', a:'#1c3760', b:'#f1b847', categories:['puzzle','brain'] },
    { id:'glyph-siege', title:'Glyph Siege', emoji:'🛡️', a:'#1b593e', b:'#d7a94b', categories:['strategy','action'] },
    { id:'stack-panic', title:'Stack Panic', emoji:'🏗️', a:'#e7a15d', b:'#a94d75', categories:['arcade','skill'] }
  ];
  const routes = Object.fromEntries(owned.map(game => [game.id, `${game.id === 'tower-builder' ? 'tower-builder/' : game.id === 'fruit-swipe' || game.id === 'tic-tac-toe' || game.id === 'territory-trail' ? `play.html?game=${game.id}` : `${game.id}/`}`]));
  const params = new URLSearchParams(location.search);
  const gameId = params.get('game');
  const partnerId = params.get('partner');
  const miniId = params.get('mini');
  const miniGames = (window.GameBoxMiniGames || []).map(game => ({ id: game.id, title: game.title, emoji: game.emoji, a: game.color, b: '#20274e', categories: [game.category || 'arcade'], mini: true }));
  const current = owned.find(game => game.id === gameId) || miniGames.find(game => game.id === (params.get('mini') || ''));
  const title = document.querySelector('#playerTitle');
  const frame = document.querySelector('#gameFrame');
  const error = document.querySelector('#loadError');
  const fullscreen = document.querySelector('#fullscreenGame');
  const actionTitle = document.querySelector('#actionGameTitle');
  const gameBadge = document.querySelector('#gameBadge');
  let partnerGames = [];
  let ownedGameLoadTimer;

  function safeInternal(path) {
    const url = new URL(path, location.href);
    return url.origin === location.origin ? url.href : null;
  }
  function makeRecommendation(game, kind = 'owned') {
    const card = document.createElement('a');
    card.className = 'recommendation-card';
    card.setAttribute('aria-label', `Play ${game.title}`);
    const destination = game.mini
      ? `arcade-player.html?mini=${encodeURIComponent(game.id)}`
      : kind === 'partner'
      ? `arcade-player.html?partner=${encodeURIComponent(game.id)}`
      : `arcade-player.html?game=${encodeURIComponent(game.id)}`;
    card.href = safeInternal(destination) || 'index.html#games';
    const art = document.createElement('span');
    art.className = 'recommendation-art';
    const name = document.createElement('span');
    name.className = 'recommendation-title';
    const play = document.createElement('span');
    play.className = 'recommendation-play';
    play.textContent = 'PLAY';
    name.append(play);
    if (kind === 'partner' && game.image) {
      const image = document.createElement('img');
      image.src = game.image;
      image.alt = '';
      image.loading = 'lazy';
      image.referrerPolicy = 'no-referrer';
      image.className = 'partner-thumb';
      art.append(image);
    } else {
      art.textContent = game.emoji || '🎮';
      art.style.setProperty('--art-a', game.a || '#4c57b9');
      art.style.setProperty('--art-b', game.b || '#c45b9a');
    }
    card.append(art, name);
    return card;
  }
  function renderRecommendations() {
    const shelves = ['#leftRecommendations', '#rightRecommendations', '#bottomRecommendations'].map(selector => document.querySelector(selector));
    shelves.forEach((shelf, index) => {
      if (!shelf) return;
      shelf.replaceChildren();
      const originalGames = [...owned.filter(game => game.id !== gameId), ...miniGames.filter(game => game.id !== miniId)];
      const partnerPicks = partnerGames.filter(game => String(game.id) !== String(partnerId));
      const candidates = [];
      for (let i = 0; i < Math.max(originalGames.length, partnerPicks.length); i++) {
        if (originalGames[i]) candidates.push({ game: originalGames[i], kind: 'owned' });
        if (partnerPicks[i]) candidates.push({ game: partnerPicks[i], kind: 'partner' });
      }
      const offset = [0, 5, 10][index];
      const amount = [5, 5, 18][index];
      candidates.slice(offset, offset + amount).forEach(item => shelf.append(makeRecommendation(item.game, item.kind)));
    });
  }
  function simplifyOwnedGame() {
    try {
      const doc = frame.contentDocument;
      if (!doc) return;
      if (doc.getElementById('gamebox-compact-embed')) return;
      const style = doc.createElement('style');
      style.id = 'gamebox-compact-embed';
      style.textContent = '.arcade-top,.page-footer{display:none!important}.arcade-shell{width:100%!important;max-width:none!important;margin:0!important;padding:8px!important}.game-layout{display:block!important}.game-card-panel{width:100%!important;margin:0!important;border-radius:12px!important}';
      if (miniId) style.textContent += 'html,body{height:100%!important;min-height:0!important;overflow:hidden!important}.wrap{height:100dvh!important;max-width:none!important;margin:0!important;padding:0!important;display:block!important}.top,.instructions,.mini-ad-slot{display:none!important}.card{height:100%!important;display:grid!important;grid-template-rows:auto minmax(0,1fr)!important;border:0!important;border-radius:0!important}.head{padding:8px 12px!important}.head p{font-size:11px!important;margin:2px 0 0!important}.board{height:auto!important;min-height:0!important}.dialog{padding:18px!important}';
      doc.head.append(style);
    } catch { /* Partner games may be hosted on another site. */ }
  }
  function chooseGame() {
    if (current) {
      title.textContent = current.title;
      actionTitle.textContent = current.title;
      gameBadge.textContent = current.emoji;
      const path = safeInternal(current.mini ? `mini-game.html?game=${encodeURIComponent(current.id)}` : routes[current.id]);
      if (path) {
        error.hidden = true;
        clearTimeout(ownedGameLoadTimer);
        frame.src = path;
        ownedGameLoadTimer = setTimeout(() => {
          try {
            const doc = frame.contentDocument;
            const pageText = `${doc?.title || ''} ${doc?.body?.innerText || ''}`;
            if (!doc || /(^|\b)(404|page not found|file not found)(\b|$)/i.test(pageText)) {
              error.hidden = false;
            }
          } catch {
            error.hidden = false;
          }
        }, 12000);
        return;
      }
    }
    if (partnerId) {
      fetch('playgama-games.json').then(response => {
        if (!response.ok) throw new Error('Catalog unavailable');
        return response.json();
      }).then(games => {
        const selected = games.find(item => String(item.id) === partnerId);
        if (!selected) throw new Error('Game not found');
        title.textContent = selected.title;
        actionTitle.textContent = selected.title;
        gameBadge.textContent = '🎮';
        const path = safeInternal(`playgama-play.html?id=${encodeURIComponent(selected.id)}`);
        if (!path) throw new Error('Invalid game path');
        error.hidden = true;
        frame.src = path;
      }).catch(() => { error.hidden = false; title.textContent = 'Game unavailable'; });
      return;
    }
    error.hidden = false;
    title.textContent = 'Choose a game';
  }

  const feedbackKey = gameId ? `game:${gameId}` : miniId ? `mini:${miniId}` : partnerId ? `partner:${partnerId}` : 'unknown';
  const feedbackStorageKey = 'gamebox-feedback-v1';
  const likeButton = document.querySelector('#likeGame');
  const dislikeButton = document.querySelector('#dislikeGame');
  const favoriteButton = document.querySelector('#favoriteGame');
  const commentButton = document.querySelector('#openComments');
  const commentsDialog = document.querySelector('#commentsDialog');
  const commentsTitle = document.querySelector('#commentsTitle');
  const commentsList = document.querySelector('#commentsList');
  const commentCount = document.querySelector('#commentCount');
  const commentForm = document.querySelector('#commentForm');
  const commentInput = document.querySelector('#commentInput');
  const rating = document.querySelector('#gameRating');
  let migratedPreferences = false;
  const readFeedback = () => {
    let all = {};
    try { all = JSON.parse(localStorage.getItem(feedbackStorageKey) || '{}') || {}; } catch {}
    if (!migratedPreferences) {
      migratedPreferences = true;
      try {
        const previous = JSON.parse(localStorage.getItem('gamebox-library-v1') || '{}') || {};
        for (const [route, saved] of Object.entries(previous)) {
          const oldParams = new URL(route, location.href).searchParams;
          const key = oldParams.has('partner') ? `partner:${oldParams.get('partner')}` : oldParams.has('mini') ? `mini:${oldParams.get('mini')}` : `game:${oldParams.get('game')}`;
          if (!oldParams.has('game') && !oldParams.has('mini') && !oldParams.has('partner')) continue;
          const current = all[key] || {};
          if (!current.vote && saved.reaction) current.vote = saved.reaction;
          if (current.favorite === undefined && saved.favorite) current.favorite = true;
          all[key] = current;
        }
        localStorage.setItem(feedbackStorageKey, JSON.stringify(all));
      } catch {}
    }
    return all;
  };
  const feedback = () => readFeedback()[feedbackKey] || { vote: '', rating: 0, comments: [] };
  const saveFeedback = value => {
    const all = readFeedback();
    all[feedbackKey] = value;
    try { localStorage.setItem(feedbackStorageKey, JSON.stringify(all)); } catch {}
  };
  function renderFeedback() {
    const saved = feedback();
    for (const [button, vote, activeText, inactiveText] of [[likeButton, 'like', 'Unlike', 'Like'], [dislikeButton, 'dislike', 'Remove dislike', 'Dislike']]) {
      const active = saved.vote === vote;
      button?.setAttribute('aria-pressed', String(active));
      const label = button?.querySelector('span');
      if (label) label.textContent = active ? activeText : inactiveText;
    }
    favoriteButton?.setAttribute('aria-pressed', String(Boolean(saved.favorite)));
    const favoriteLabel = favoriteButton?.querySelector('span');
    if (favoriteLabel) favoriteLabel.textContent = saved.favorite ? 'Saved' : 'Favorite';
    rating.replaceChildren();
    for (let value = 1; value <= 5; value++) {
      const star = document.createElement('button');
      star.type = 'button';
      star.className = 'rating-star';
      star.textContent = value <= Number(saved.rating || 0) ? '★' : '☆';
      star.setAttribute('aria-label', `${value} ${value === 1 ? 'star' : 'stars'}`);
      star.setAttribute('aria-pressed', String(Number(saved.rating) === value));
      star.addEventListener('click', () => {
        const next = feedback();
        next.rating = Number(next.rating) === value ? 0 : value;
        saveFeedback(next);
        renderFeedback();
      });
      rating.append(star);
    }
    const amount = Array.isArray(saved.comments) ? saved.comments.length : 0;
    commentCount.textContent = amount ? `(${amount})` : '';
    if (!commentsList) return;
    commentsList.replaceChildren();
    if (!amount) {
      const empty = document.createElement('p');
      empty.className = 'comments-empty';
      empty.textContent = 'No comments yet. Start the conversation.';
      commentsList.append(empty);
    } else {
      saved.comments.forEach(item => {
        const card = document.createElement('article');
        card.className = 'comment-entry';
        const date = document.createElement('time');
        date.dateTime = item.date;
        date.textContent = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(item.date));
        const body = document.createElement('p');
        body.textContent = item.text;
        card.append(date, body);
        commentsList.append(card);
      });
    }
  }
  likeButton?.addEventListener('click', () => {
    const saved = feedback();
    saved.vote = saved.vote === 'like' ? '' : 'like';
    saveFeedback(saved);
    renderFeedback();
  });
  dislikeButton?.addEventListener('click', () => {
    const saved = feedback();
    saved.vote = saved.vote === 'dislike' ? '' : 'dislike';
    saveFeedback(saved);
    renderFeedback();
  });
  favoriteButton?.addEventListener('click', () => {
    const saved = feedback();
    saved.favorite = !saved.favorite;
    saveFeedback(saved);
    renderFeedback();
  });
  commentButton?.addEventListener('click', () => {
    commentsTitle.textContent = `${title.textContent} comments`;
    renderFeedback();
    commentsDialog.showModal();
  });
  commentForm?.addEventListener('submit', event => {
    event.preventDefault();
    const text = commentInput.value.trim();
    if (!text) return;
    const saved = feedback();
    saved.comments = Array.isArray(saved.comments) ? saved.comments : [];
    saved.comments.push({ text: text.slice(0, 500), date: new Date().toISOString() });
    saved.comments = saved.comments.slice(-100);
    saveFeedback(saved);
    commentInput.value = '';
    renderFeedback();
    commentInput.focus();
  });
  renderFeedback();
  frame.addEventListener('error', () => { clearTimeout(ownedGameLoadTimer); error.hidden = false; });
  frame.addEventListener('load', () => {
    simplifyOwnedGame();
    if (!partnerId) {
      clearTimeout(ownedGameLoadTimer);
      try {
        const doc = frame.contentDocument;
        const pageText = `${doc?.title || ''} ${doc?.body?.innerText || ''}`;
        error.hidden = !(!doc || /(^|\b)(404|page not found|file not found)(\b|$)/i.test(pageText));
      } catch {
        error.hidden = false;
      }
    }
  });
  fetch('playgama-games.json')
    .then(response => {
      if (!response.ok) throw new Error('Partner catalog unavailable');
      return response.json();
    })
    .then(games => {
      partnerGames = Array.isArray(games) ? games : [];
      renderRecommendations();
    })
    .catch(err => {
      console.error('Partner recommendations could not load:', err);
      partnerGames = [];
      renderRecommendations();
    });
  renderRecommendations();
  chooseGame();
  const frameWrap = document.querySelector('.game-frame-wrap');
  const minimizeButton = document.querySelector('#minimizeGame');
  const backLink = document.querySelector('.back-link');
  const centerColumn = document.querySelector('.center-column');
  let isMinimized = false;

  function updateFullscreenControl() {
    const active = document.fullscreenElement === frameWrap || Boolean(frameWrap?.classList.contains('player-expanded'));
    if (!fullscreen) return;
    fullscreen.textContent = active ? '⤢' : '⛶';
    fullscreen.setAttribute('aria-label', active ? 'Exit fullscreen' : 'Enter fullscreen');
    fullscreen.setAttribute('aria-pressed', String(active));
    fullscreen.title = active ? 'Exit fullscreen (Esc)' : 'Enter fullscreen';
  }

  fullscreen?.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement === frameWrap) {
        await document.exitFullscreen();
      } else if (frameWrap?.classList.contains('player-expanded')) {
        frameWrap.classList.remove('player-expanded');
        updateFullscreenControl();
      } else if (frameWrap?.requestFullscreen) {
        await frameWrap.requestFullscreen();
      } else {
        // CSS fallback for browsers without the Fullscreen API.
        frameWrap?.classList.add('player-expanded');
        updateFullscreenControl();
      }
    } catch (err) {
      // If the browser rejects the Fullscreen API, still provide an expanded view.
      frameWrap?.classList.add('player-expanded');
      updateFullscreenControl();
      console.warn('Fullscreen API unavailable; using expanded view:', err);
    }
  });
  document.addEventListener('fullscreenchange', updateFullscreenControl);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  });

  minimizeButton?.addEventListener('click', () => {
    isMinimized = !isMinimized;
    centerColumn?.classList.toggle('game-minimized', isMinimized);
    minimizeButton.textContent = isMinimized ? 'Back to Game' : '−';
    minimizeButton.setAttribute('aria-expanded', String(!isMinimized));
    minimizeButton.setAttribute('aria-label', isMinimized ? 'Back to Game' : 'Minimize game');
    minimizeButton.title = isMinimized ? 'Back to Game' : 'Minimize game';
    if (isMinimized) {
      frameWrap?.classList.remove('player-expanded');
      if (document.fullscreenElement === frameWrap) document.exitFullscreen().catch(() => {});
      updateFullscreenControl();
    }
  });

  // Keep a real, keyboard-accessible link to the games list. Do not depend on
  // browser history, which may be empty when a player opens a game directly.
  backLink?.addEventListener('click', event => {
    if (document.fullscreenElement === frameWrap) {
      event.preventDefault();
      document.exitFullscreen().catch(() => {});
      window.location.assign(backLink.href);
    }
  });
  updateFullscreenControl();
})();;;
