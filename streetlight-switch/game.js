(() => {
  const board = document.querySelector('#board');
  const levelNode = document.querySelector('#level');
  const movesNode = document.querySelector('#moves');
  const bestNode = document.querySelector('#best');
  const message = document.querySelector('#message');
  const nextButton = document.querySelector('#next');
  let level = 1;
  let size = 4;
  let moves = 0;
  let lights = [];
  let solved = false;
  let best = 1;

  try { best = Math.max(1, Number(localStorage.getItem('streetlight-switch-best') || 1)); } catch {}

  function puzzleSize(stage) { return stage < 4 ? 4 : stage < 8 ? 5 : 6; }
  function toggleAt(row, col) {
    for (const [dr, dc] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < size && c >= 0 && c < size) lights[r * size + c] = !lights[r * size + c];
    }
  }
  function render() {
    board.replaceChildren();
    board.style.gridTemplateColumns = `repeat(${size}, minmax(0, 1fr))`;
    lights.forEach((on, index) => {
      const row = Math.floor(index / size);
      const col = index % size;
      const button = document.createElement('button');
      button.className = `lamp${on ? ' on' : ''}`;
      button.type = 'button';
      button.setAttribute('role', 'gridcell');
      button.setAttribute('aria-label', `Row ${row + 1}, column ${col + 1}, ${on ? 'on' : 'off'}`);
      button.setAttribute('aria-pressed', String(on));
      button.textContent = on ? '✦' : '·';
      button.disabled = solved;
      button.addEventListener('click', () => {
        if (solved) return;
        toggleAt(row, col);
        moves += 1;
        movesNode.textContent = String(moves);
        if (lights.every(light => !light)) win();
        else message.textContent = 'Nice flip. Keep tracing the plus-shapes.';
        render();
      });
      board.append(button);
    });
  }
  function makeLevel() {
    size = puzzleSize(level);
    moves = 0;
    solved = false;
    lights = Array(size * size).fill(false);
    const steps = size + level + 2;
    let seed = (level * 2654435761) >>> 0;
    const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < steps; i++) toggleAt(Math.floor(random() * size), Math.floor(random() * size));
    if (lights.every(light => !light)) toggleAt(Math.floor(random() * size), Math.floor(random() * size));
    levelNode.textContent = String(level);
    movesNode.textContent = '0';
    bestNode.textContent = String(best);
    message.classList.remove('win');
    message.textContent = `Level ${level}: turn every lamp off.`;
    nextButton.hidden = true;
    render();
  }
  function win() {
    solved = true;
    message.classList.add('win');
    message.textContent = `Grid cleared in ${moves} ${moves === 1 ? 'move' : 'moves'}! The next puzzle is ready.`;
    if (level >= best) {
      best = level + 1;
      bestNode.textContent = String(best);
      try { localStorage.setItem('streetlight-switch-best', String(best)); } catch {}
    }
    nextButton.hidden = false;
  }
  document.querySelector('#restart').addEventListener('click', makeLevel);
  nextButton.addEventListener('click', () => { level += 1; makeLevel(); });
  makeLevel();
})();
