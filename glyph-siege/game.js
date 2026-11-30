(() => {
  const canvas = document.querySelector('#field');
  const ctx = canvas.getContext('2d');
  const embedded = Boolean(window.frameElement);
  document.body.classList.toggle('gamebox-embed', embedded);
  const $ = selector => document.querySelector(selector);
  const ui = { wave: $('#wave'), gold: $('#gold'), lives: $('#lives'), stops: $('#stops'), banner: $('#banner'), overlay: $('#overlay'), overlayTitle: $('#overlayTitle'), overlayCopy: $('#overlayCopy'), overlayAction: $('#overlayAction'), start: $('#waveButton'), pause: $('#pause'), restart: $('#restart'), sell: $('#sell'), sound: $('#sound') };
  const W = 960, H = 560, towerTypes = {
    dart: { name: 'Needle', cost: 45, range: 145, cooldown: .48, damage: 12, speed: 520, color: '#b9f0d8' },
    frost: { name: 'Frost', cost: 65, range: 128, cooldown: .82, damage: 4, speed: 410, slow: .55, color: '#9be5ff' },
    burst: { name: 'Nova', cost: 85, range: 120, cooldown: 1.25, damage: 18, speed: 340, splash: 46, color: '#ffc77b' }
  };
  const path = [[-20, 250], [250, 250], [250, 115], [610, 115], [610, 355], [390, 355], [390, 470], [845, 470], [845, 260], [980, 260]];
  const segments = path.slice(1).map((point, index) => {
    const a = path[index], b = point, length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { a, b, length };
  });
  const pathLength = segments.reduce((sum, segment) => sum + segment.length, 0);
  const grass = Array.from({ length: 140 }, (_, i) => ({ x: (i * 83 + 37) % W, y: (i * 137 + 29) % H, r: 1 + i % 3, phase: i * .7 }));
  let towers = [], enemies = [], shots = [], particles = [], gold = 160, lives = 20, wave = 0, stops = 0, spawnLeft = 0, spawnClock = 0, waveActive = false, active = false, paused = false, ended = false, selectedType = 'dart', selectedTower = null, cursor = { x: 120, y: 390 }, raf = 0, previous = 0, soundOn = true, audio;
  const pointOnPath = distance => {
    let left = Math.max(0, distance);
    for (const segment of segments) {
      if (left <= segment.length) {
        const t = left / segment.length;
        return { x: segment.a[0] + (segment.b[0] - segment.a[0]) * t, y: segment.a[1] + (segment.b[1] - segment.a[1]) * t };
      }
      left -= segment.length;
    }
    return { x: path.at(-1)[0], y: path.at(-1)[1] };
  };
  const distanceToPath = (x, y) => segments.reduce((best, segment) => {
    const [ax, ay] = segment.a, [bx, by] = segment.b, dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    return Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy));
  }, Infinity);
  const say = text => { ui.banner.textContent = text; };
  function beep(frequency = 560, duration = .07) {
    if (!soundOn) return;
    try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); const oscillator = audio.createOscillator(), gain = audio.createGain(); oscillator.frequency.value = frequency; gain.gain.value = .025; oscillator.connect(gain).connect(audio.destination); oscillator.start(); oscillator.stop(audio.currentTime + duration); } catch {}
  }
  function updateHud() {
    ui.wave.textContent = `${wave} / 10`;
    ui.gold.textContent = String(Math.floor(gold));
    ui.lives.textContent = String(lives);
    ui.stops.textContent = String(stops);
    ui.start.disabled = !active || paused || waveActive || ended;
    ui.start.textContent = wave >= 10 ? 'Final wave launched' : `Start wave ${wave + 1}`;
    ui.pause.disabled = !active || ended;
    ui.pause.textContent = paused ? 'Resume' : 'Pause';
    ui.sell.disabled = !selectedTower;
  }
  function fitCanvas() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(box.width * ratio);
    canvas.height = Math.round(box.height * ratio);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    draw();
  }
  function reset() {
    cancelAnimationFrame(raf); towers = []; enemies = []; shots = []; particles = []; gold = 160; lives = 20; wave = 0; stops = 0; spawnLeft = 0; spawnClock = 0; waveActive = false; active = true; paused = false; ended = false; selectedTower = null; selectedType = 'dart';
    document.querySelectorAll('.tower-option').forEach(button => { const selected = button.dataset.tower === selectedType; button.classList.toggle('selected', selected); button.setAttribute('aria-pressed', String(selected)); });
    ui.overlay.hidden = true; say('Place a tower beside the path, then launch wave one.'); updateHud(); draw(); previous = performance.now(); raf = requestAnimationFrame(loop);
  }
  function beginWave() {
    if (!active || paused || waveActive || ended || wave >= 10) return;
    wave += 1; spawnLeft = 7 + wave * 2; spawnClock = 0; waveActive = true; say(`Wave ${wave}: ${spawnLeft} shadows approaching.`); beep(440, .12); updateHud();
  }
  function makeEnemy() {
    const boss = wave % 5 === 0 && spawnLeft === 0;
    const maxHp = (28 + wave * 7) * (boss ? 5 : 1);
    enemies.push({ distance: 0, hp: maxHp, maxHp, speed: (37 + wave * 2.4) * (boss ? .68 : 1), radius: boss ? 19 : 11 + Math.min(4, wave * .3), boss, slowTime: 0, dead: false });
    if (boss) say(`Wave ${wave} boss: the Warden is here!`);
  }
  function placeTower(x, y) {
    if (!active || paused || ended) return;
    const existing = towers.find(tower => Math.hypot(tower.x - x, tower.y - y) < 24);
    if (existing) { selectedTower = existing; selectedType = ''; updateHud(); draw(); return; }
    const data = towerTypes[selectedType];
    if (!data) { selectedTower = null; return; }
    if (distanceToPath(x, y) < 45) { say('That spot is too close to the trail.'); beep(180); return; }
    if (x < 32 || x > W - 32 || y < 42 || y > H - 32) { say('Choose a clear patch of grass.'); return; }
    if (gold < data.cost) { say(`Need ${data.cost} gold for a ${data.name} tower.`); beep(180); return; }
    gold -= data.cost;
    const tower = { x, y, type: selectedType, cooldown: .2, totalSpent: data.cost };
    towers.push(tower); selectedTower = tower; say(`${data.name} tower placed.`); beep(740); updateHud(); draw();
  }
  function selectCanvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width * W;
    const y = (event.clientY - rect.top) / rect.height * H;
    cursor = { x, y }; canvas.focus({ preventScroll: true }); placeTower(x, y);
  }
  function removeEnemy(enemy, reward = true) {
    if (enemy.dead) return;
    enemy.dead = true; burst(pointOnPath(enemy.distance).x, pointOnPath(enemy.distance).y, enemy.boss ? '#ffbd74' : '#c09afa', enemy.boss ? 30 : 12);
    if (reward) { gold += enemy.boss ? 45 : 8; stops += 1; beep(enemy.boss ? 260 : 660, .045); }
  }
  function damage(enemy, amount) {
    if (enemy.dead) return;
    enemy.hp -= amount;
    if (enemy.hp <= 0) removeEnemy(enemy);
  }
  function fire(tower, target, type) {
    tower.cooldown = type.cooldown;
    const pos = pointOnPath(target.distance);
    shots.push({ x: tower.x, y: tower.y, target, speed: type.speed, color: type.color, type: tower.type, lastX: pos.x, lastY: pos.y });
  }
  function impact(shot) {
    const data = towerTypes[shot.type], pos = pointOnPath(shot.target.distance);
    burst(pos.x, pos.y, data.color, shot.type === 'burst' ? 20 : 8);
    if (shot.type === 'burst') {
      enemies.forEach(enemy => { if (!enemy.dead) { const p = pointOnPath(enemy.distance); if (Math.hypot(p.x - pos.x, p.y - pos.y) <= data.splash) damage(enemy, data.damage); } });
    } else {
      damage(shot.target, data.damage);
      if (data.slow && !shot.target.dead) { shot.target.slowTime = 1.6; shot.target.slowFactor = data.slow; }
    }
  }
  function lose() {
    ended = true; waveActive = false; cancelAnimationFrame(raf); ui.overlay.hidden = false; ui.overlayTitle.textContent = 'The gate has fallen'; ui.overlayCopy.textContent = `You stopped ${stops} shadows across ${wave} waves. Rearrange your towers and try a new defense.`; ui.overlayAction.textContent = 'Try again'; say('The crystal gate is lost.'); updateHud();
  }
  function win() {
    ended = true; waveActive = false; cancelAnimationFrame(raf); ui.overlay.hidden = false; ui.overlayTitle.textContent = 'The crystal is safe!'; ui.overlayCopy.textContent = `All ten waves defeated. Your towers stopped ${stops} shadows with ${lives} gate strength left.`; ui.overlayAction.textContent = 'Defend again'; say('Victory! Ten waves repelled.'); beep(880, .2); updateHud();
  }
  function update(dt) {
    if (waveActive) {
      spawnClock -= dt;
      if (spawnLeft > 0 && spawnClock <= 0) { makeEnemy(); spawnLeft -= 1; spawnClock = Math.max(.42, .98 - wave * .045); }
      enemies.forEach(enemy => {
        if (enemy.dead) return;
        if (enemy.slowTime > 0) enemy.slowTime -= dt;
        enemy.distance += enemy.speed * (enemy.slowTime > 0 ? enemy.slowFactor : 1) * dt;
        if (enemy.distance >= pathLength) { enemy.dead = true; lives -= enemy.boss ? 4 : 1; say(enemy.boss ? 'The Warden hit the gate! Four strength lost.' : 'A shadow slipped past the defenses.'); if (lives <= 0) lose(); }
      });
      enemies = enemies.filter(enemy => !enemy.dead);
      if (waveActive && spawnLeft <= 0 && enemies.length === 0) {
        waveActive = false;
        if (wave >= 10) win();
        else { const bonus = 18 + wave * 2; gold += bonus; say(`Wave ${wave} clear. +${bonus} gold. Tune your defense, then launch wave ${wave + 1}.`); beep(820); }
      }
    }
    towers.forEach(tower => {
      tower.cooldown -= dt;
      if (tower.cooldown > 0) return;
      const data = towerTypes[tower.type];
      const target = enemies.filter(enemy => { const p = pointOnPath(enemy.distance); return Math.hypot(p.x - tower.x, p.y - tower.y) <= data.range; }).sort((a, b) => b.distance - a.distance)[0];
      if (target) fire(tower, target, data);
    });
    shots = shots.filter(shot => {
      if (shot.target.dead) return false;
      const target = pointOnPath(shot.target.distance), dx = target.x - shot.x, dy = target.y - shot.y, distance = Math.hypot(dx, dy), step = shot.speed * dt;
      shot.lastX = target.x; shot.lastY = target.y;
      if (distance <= step + shot.target.radius) { impact(shot); return false; }
      shot.x += dx / distance * step; shot.y += dy / distance * step; return true;
    });
    particles = particles.filter(particle => { particle.life -= dt; particle.x += particle.vx * dt; particle.y += particle.vy * dt; particle.vx *= .98; particle.vy = particle.vy * .98 + 10 * dt; return particle.life > 0; });
    updateHud();
  }
  function roundedRect(x, y, width, height, radius) {
    ctx.beginPath(); ctx.roundRect(x, y, width, height, radius); ctx.fill();
  }
  function draw() {
    if (!ctx) return;
    const background = ctx.createLinearGradient(0, 0, W, H); background.addColorStop(0, '#345744'); background.addColorStop(.5, '#2c4a43'); background.addColorStop(1, '#3e5e45');
    ctx.fillStyle = background; ctx.fillRect(0, 0, W, H);
    grass.forEach(mark => { ctx.globalAlpha = .13 + (Math.sin(mark.phase + performance.now() * .001) + 1) * .055; ctx.fillStyle = '#d9ecaa'; ctx.beginPath(); ctx.arc(mark.x, mark.y, mark.r, 0, Math.PI * 2); ctx.fill(); }); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#182636'; ctx.lineWidth = 58; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath(); path.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    ctx.strokeStyle = '#bdab79'; ctx.lineWidth = 48; ctx.setLineDash([15, 12]); ctx.beginPath(); path.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = '#e1cd96'; ctx.globalAlpha = .3; ctx.lineWidth = 2; ctx.beginPath(); path.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.fillStyle = '#bcebd3'; ctx.shadowColor = '#83f1d7'; ctx.shadowBlur = 22; ctx.beginPath(); ctx.arc(916, 260, 20, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#f3f5e9'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText('GATE', 916, 296);
    towers.forEach(tower => {
      const data = towerTypes[tower.type], isSelected = tower === selectedTower;
      if (isSelected) { ctx.strokeStyle = '#fff1a6'; ctx.globalAlpha = .38; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(tower.x, tower.y, data.range, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
      ctx.fillStyle = '#192737'; ctx.beginPath(); ctx.arc(tower.x, tower.y + 3, 20, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = data.color; ctx.shadowColor = data.color; ctx.shadowBlur = 15; ctx.beginPath(); ctx.arc(tower.x, tower.y, 16, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#1b2b39'; ctx.font = 'bold 16px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tower.type === 'dart' ? '◆' : tower.type === 'frost' ? '❄' : '✹', tower.x, tower.y + 1); ctx.textBaseline = 'alphabetic';
    });
    enemies.forEach(enemy => {
      const p = pointOnPath(enemy.distance); ctx.fillStyle = enemy.boss ? '#7e4b74' : '#735c9b'; ctx.shadowColor = enemy.boss ? '#ff985f' : '#ae8bea'; ctx.shadowBlur = enemy.boss ? 18 : 8; ctx.beginPath(); ctx.arc(p.x, p.y, enemy.radius, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#fff2da'; ctx.beginPath(); ctx.arc(p.x - enemy.radius * .3, p.y - 2, 2, 0, Math.PI * 2); ctx.arc(p.x + enemy.radius * .3, p.y - 2, 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#263344'; roundedRect(p.x - enemy.radius, p.y - enemy.radius - 9, enemy.radius * 2, 4, 2); ctx.fillStyle = enemy.boss ? '#ff9b68' : '#8fe0c2'; roundedRect(p.x - enemy.radius, p.y - enemy.radius - 9, enemy.radius * 2 * Math.max(0, enemy.hp / enemy.maxHp), 4, 2);
    });
    shots.forEach(shot => { ctx.fillStyle = towerTypes[shot.type].color; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(shot.x, shot.y, shot.type === 'burst' ? 5 : 3.5, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; });
    particles.forEach(particle => { ctx.globalAlpha = Math.max(0, particle.life * 1.8); ctx.fillStyle = particle.color; ctx.beginPath(); ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2); ctx.fill(); }); ctx.globalAlpha = 1;
    if (active && !paused && selectedType && !ended) { const clear = distanceToPath(cursor.x, cursor.y) >= 45; ctx.globalAlpha = .45; ctx.strokeStyle = clear ? towerTypes[selectedType].color : '#ff7c72'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cursor.x, cursor.y, towerTypes[selectedType].range, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = .85; ctx.fillStyle = clear ? towerTypes[selectedType].color : '#ff7c72'; ctx.beginPath(); ctx.arc(cursor.x, cursor.y, 8, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
  }
  function loop(now) {
    if (!active || paused || ended) return;
    const dt = Math.min(.04, Math.max(0, (now - previous) / 1000)); previous = now; update(dt); draw();
    if (active && !paused && !ended) raf = requestAnimationFrame(loop);
  }
  document.querySelectorAll('.tower-option').forEach(button => button.addEventListener('click', () => {
    selectedType = button.dataset.tower; selectedTower = null;
    document.querySelectorAll('.tower-option').forEach(option => { const selected = option === button; option.classList.toggle('selected', selected); option.setAttribute('aria-pressed', String(selected)); });
    say(`${towerTypes[selectedType].name} selected. Place it on clear grass.`); updateHud(); draw(); canvas.focus({ preventScroll: true });
  }));
  canvas.addEventListener('pointermove', event => { const rect = canvas.getBoundingClientRect(); cursor = { x: (event.clientX - rect.left) / rect.width * W, y: (event.clientY - rect.top) / rect.height * H }; if (active) draw(); });
  canvas.addEventListener('pointerdown', event => selectCanvasPoint(event));
  canvas.addEventListener('keydown', event => {
    const move = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[event.key];
    if (move) { event.preventDefault(); cursor.x = Math.max(24, Math.min(W - 24, cursor.x + move[0])); cursor.y = Math.max(45, Math.min(H - 24, cursor.y + move[1])); draw(); }
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); placeTower(cursor.x, cursor.y); }
    if (event.key === 'Escape') { selectedTower = null; draw(); }
  });
  ui.overlayAction.addEventListener('click', reset);
  ui.restart.addEventListener('click', () => { active = true; ui.overlay.hidden = true; reset(); });
  ui.start.addEventListener('click', beginWave);
  ui.pause.addEventListener('click', () => {
    if (!active || ended) return;
    paused = !paused;
    if (paused) { cancelAnimationFrame(raf); say('Defense paused. Your towers are holding position.'); }
    else { previous = performance.now(); say('Defense resumed.'); raf = requestAnimationFrame(loop); }
    updateHud(); draw();
  });
  ui.sell.addEventListener('click', () => {
    if (!selectedTower) return;
    const tower = selectedTower, refund = Math.floor(tower.totalSpent * .65);
    towers = towers.filter(item => item !== tower); selectedTower = null; gold += refund; say(`Tower sold for ${refund} gold.`); updateHud(); draw();
  });
  ui.sound.addEventListener('click', () => { soundOn = !soundOn; ui.sound.textContent = soundOn ? 'Sound on' : 'Sound off'; ui.sound.setAttribute('aria-pressed', String(soundOn)); if (soundOn) beep(); });
  window.addEventListener('resize', fitCanvas);
  ui.overlay.hidden = false; updateHud(); fitCanvas();
  if (embedded) reset();
})();
