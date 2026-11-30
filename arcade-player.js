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
    { id:'glyph-siege', title:'Glyph Siege', emoji:'🛡️', a:'#1b593e', b:'#d7a94b', categories:['strategy','action'] }
  ];
  const routes = Object.fromEntries(owned.map(game => [game.id, `${game.id === 'tower-builder' ? 'stack-panic/' : game.id === 'fruit-swipe' || game.id === 'tic-tac-toe' || game.id === 'territory-trail' ? `play.html?game=${game.id}` : `${game.id}/`}`]));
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
      if (!doc || doc.getElementById('gamebox-compact-embed')) return;
      const style = doc.createElement('style');
      style.id = 'gamebox-compact-embed';
      style.textContent = '.arcade-top,.game-intro,.info-panel,.page-footer,.action-note,.campaign-badge{display:none!important}.arcade-shell{width:100%!important;max-width:none!important;margin:0!important;padding:8px!important}.game-layout{display:block!important}.game-card-panel{width:100%!important;margin:0!important;border-radius:12px!important}';
      if (miniId) style.textContent += 'html,body{height:100%!important;min-height:0!important;overflow:hidden!important}.wrap{height:100dvh!important;max-width:none!important;margin:0!important;padding:0!important;display:block!important}.top,.instructions,.mini-ad-slot{display:none!important}.card{height:100%!important;display:grid!important;grid-template-rows:auto minmax(0,1fr)!important;border:0!important;border-radius:0!important}.head{padding:8px 12px!important}.head p{font-size:11px!important;margin:2px 0 0!important}.board{height:auto!important;min-height:0!important}.dialog{padding:18px!important}';
      if (gameId === 'glyph-siege') style.textContent += 'html,body{width:100%!important;height:100%!important;min-height:0!important;overflow:hidden!important}.shell{width:100%!important;height:100dvh!important;max-width:none!important;margin:0!important;padding:0!important;display:grid!important;grid-template-rows:32px minmax(0,1fr)!important}.top{height:32px!important;padding:0 10px!important}.game-card{height:100%!important;min-height:0!important;display:grid!important;grid-template-rows:auto minmax(0,1fr) auto!important;border-radius:0!important}.intro{min-width:0!important;align-items:center!important;flex-direction:row!important;padding:6px 10px!important;gap:8px!important}.intro h1{font-size:clamp(18px,3vw,25px)!important;margin:2px 0!important}.lede{font-size:10px!important;line-height:1.25!important}.stats{width:auto!important;flex:0 0 auto!important;gap:clamp(5px,1.5vw,14px)!important}.stats span{font-size:7px!important}.stats b{font-size:13px!important}.playfield-wrap{height:100%!important;min-height:0!important;overflow:hidden!important}.playfield-wrap canvas{width:100%!important;height:100%!important;max-height:none!important;object-fit:fill!important}.controls{min-height:0!important;align-items:center!important;flex-direction:row!important;justify-content:space-between!important;padding:5px 7px!important;gap:5px!important}.tower-palette,.action-group{min-width:0!important;gap:4px!important}.tower-option{min-width:0!important;min-height:36px!important;padding:3px 6px!important;gap:4px!important}.tower-option small{font-size:7px!important}.tower-symbol{width:22px!important;height:22px!important}.primary-button,.secondary-button{min-width:0!important;min-height:32px!important;padding:0 7px!important;font-size:9px!important}.help{display:none!important}@media(max-width:540px){.intro{align-items:flex-start!important;flex-direction:column!important;gap:3px!important;padding:5px 8px!important}.intro>div:first-child{display:flex!important;align-items:center!important;gap:7px!important}.eyebrow{font-size:7px!important}.lede{display:none!important}.stats{width:100%!important;justify-content:space-between!important}.stats span{font-size:6px!important}.stats b{font-size:11px!important}.controls{align-items:stretch!important;flex-direction:column!important;padding:4px!important;gap:3px!important}.tower-palette{justify-content:stretch!important}.tower-option{flex:1!important;padding:2px!important}.action-group{width:100%!important;display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important}.primary-button,.secondary-button{padding:0 3px!important;font-size:8px!important}}';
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
  fetch('playgama-games.json').then(response => response.ok ? response.json() : []).then(games => {
    const allowedHosts = new Set(['playgama.com', 'deadlydescent.net', 'mrracer.online', 'blockblastmaster.io', 'snake-2048.com', 'stickmankombat.io']);
    partnerGames = games.filter(game => {
      try { const url = new URL(game.gameURL); return url.protocol === 'https:' && allowedHosts.has(url.hostname) && game.title; } catch { return false; }
    }).sort((a, b) => {
      const featured = gameTitle => /arrow|bus parking|park tycoon|perfect makeover|pick me up|war survival z|tele.?explorer/i.test(gameTitle) ? 1 : 0;
      return featured(b.title) - featured(a.title);
    }).slice(0, 60);
    renderRecommendations();
  }).catch(() => {});
  renderRecommendations();
  chooseGame();
  fullscreen?.addEventListener('click', () => {
    if (frame.requestFullscreen) frame.requestFullscreen();
  });
})();
