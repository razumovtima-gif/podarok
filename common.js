// Снег на фоне
(function spawnSnow() {
  const layer = document.createElement('div');
  layer.className = 'snow-layer';
  document.body.prepend(layer);
  for (let i = 0; i < 28; i++) {
    const s = document.createElement('div');
    s.className = 'snowflake';
    const size = 2 + Math.random() * 4;
    s.style.width = `${size}px`;
    s.style.height = `${size}px`;
    s.style.left = `${Math.random() * 100}%`;
    s.style.opacity = `${0.3 + Math.random() * 0.6}`;
    s.style.animationDuration = `${6 + Math.random() * 8}s`;
    s.style.animationDelay = `${Math.random() * 6}s`;
    layer.appendChild(s);
  }
})();

function launchConfetti() {
  const colors = ['#f5c451', '#ef4444', '#22c55e', '#38bdf8', '#f472b6'];
  for (let i = 0; i < 45; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.left = `${Math.random() * 100}%`;
    c.style.background = colors[i % colors.length];
    c.style.animationDelay = `${Math.random() * 0.6}s`;
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 3500);
  }
}

function initQuest(config) {
  const screens = {
    hub: document.getElementById('screen-hub'),
    puzzle: document.getElementById('screen-puzzle'),
    memory: document.getElementById('screen-memory'),
    custom: document.getElementById('screen-custom'),
    final: document.getElementById('screen-final'),
  };

  window.showScreen = (name) => {
    Object.values(screens).forEach((s) => s.classList.add('hidden'));
    screens[name].classList.remove('hidden');
  };

  window.completeTask = (num) => {
    const btn = document.getElementById(`task-btn-${num}`);
    btn.classList.add('done');
    document.getElementById(`task-badge-${num}`).textContent = `Цифра: ${config.code[num - 1]}`;
    showScreen('hub');
  };

  // --- 1. ПАЗЛ-ФОТО (2 этапа подряд) ---
  let puzzleStage = 0;
  let selectedTile = null;

  document.getElementById('task-btn-1').onclick = () => {
    puzzleStage = 0;
    selectedTile = null;
    renderPuzzle();
    showScreen('puzzle');
  };

  function renderPuzzle() {
    const grid = document.getElementById('puzzle-grid');
    const title = document.getElementById('puzzle-title');
    const msg = document.getElementById('puzzle-msg');
    title.textContent = `Фото-пазл ${puzzleStage + 1} из ${config.puzzles.length}`;
    msg.textContent = 'Нажми на две плитки, чтобы поменять их местами';
    grid.innerHTML = '';

    const order = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    if (order.every((v, i) => v === i)) [order[0], order[1]] = [order[1], order[0]];

    const imgUrl = config.puzzles[puzzleStage];
    order.forEach((pos) => {
      const tile = document.createElement('div');
      tile.className = 'puzzle-tile';
      tile.dataset.pos = pos;
      tile.style.backgroundImage = `url('${imgUrl}')`;
      tile.style.backgroundPosition = `${(pos % 3) * 50}% ${Math.floor(pos / 3) * 50}%`;

      tile.onclick = () => {
        if (!selectedTile) {
          selectedTile = tile;
          tile.classList.add('selected');
        } else if (selectedTile === tile) {
          tile.classList.remove('selected');
          selectedTile = null;
        } else {
          const tmpPos = selectedTile.dataset.pos;
          const tmpBg = selectedTile.style.backgroundPosition;
          selectedTile.dataset.pos = tile.dataset.pos;
          selectedTile.style.backgroundPosition = tile.style.backgroundPosition;
          tile.dataset.pos = tmpPos;
          tile.style.backgroundPosition = tmpBg;
          selectedTile.classList.remove('selected');
          selectedTile = null;

          const current = [...grid.children].map((c) => Number(c.dataset.pos));
          if (current.every((v, i) => v === i)) {
            if (puzzleStage < config.puzzles.length - 1) {
              puzzleStage++;
              msg.textContent = 'Супер! Переходим ко второму фото...';
              setTimeout(renderPuzzle, 900);
            } else {
              msg.textContent = `Готово! Первая цифра кода: ${config.code[0]}`;
              setTimeout(() => completeTask(1), 1100);
            }
          }
        }
      };
      grid.appendChild(tile);
    });
  }

  // --- 2. НАЙДИ ПАРУ (3D-карточки) ---
  document.getElementById('task-btn-2').onclick = () => {
    renderMemory();
    showScreen('memory');
  };

  function renderMemory() {
    const grid = document.getElementById('memory-grid');
    const msg = document.getElementById('memory-msg');
    msg.textContent = 'Ходов: 0';
    grid.innerHTML = '';

    const deck = [...config.memory, ...config.memory].sort(() => Math.random() - 0.5);
    let open = [];
    let matched = 0;
    let moves = 0;
    let lock = false;

    deck.forEach((symbol) => {
      const card = document.createElement('button');
      card.className = 'mem-card';
      card.dataset.symbol = symbol;
      card.innerHTML = `<span class="mem-face mem-front">❄️</span><span class="mem-face mem-back">${symbol}</span>`;
      card.onclick = () => {
        if (lock || card.classList.contains('open') || card.classList.contains('matched')) return;
        card.classList.add('open');
        open.push(card);

        if (open.length === 2) {
          lock = true;
          moves++;
          msg.textContent = `Ходов: ${moves}`;
          const [a, b] = open;
          if (a.dataset.symbol === b.dataset.symbol) {
            a.classList.add('matched');
            b.classList.add('matched');
            matched++;
            open = [];
            lock = false;
            if (matched === config.memory.length) {
              msg.textContent = `Победа за ${moves} ходов! Вторая цифра: ${config.code[1]}`;
              setTimeout(() => completeTask(2), 1100);
            }
          } else {
            setTimeout(() => {
              a.classList.remove('open');
              b.classList.remove('open');
              open = [];
              lock = false;
            }, 650);
          }
        }
      };
      grid.appendChild(card);
    });
  }

  // --- 3. ИНДИВИДУАЛЬНАЯ ИГРА ---
  document.getElementById('task-btn-3').onclick = () => {
    config.initCustom();
    showScreen('custom');
  };

  // --- АВТОПЕРЕХОД В ПОЛЯХ КОДА И ПРОВЕРКА ---
  const inputs = ['d1', 'd2', 'd3'].map((id) => document.getElementById(id));
  inputs.forEach((inp, idx) => {
    inp.addEventListener('input', () => {
      if (inp.value && idx < 2) inputs[idx + 1].focus();
    });
  });

  document.getElementById('check-code-btn').onclick = () => {
    const entered = inputs.map((i) => i.value.trim()).join('');
    const err = document.getElementById('code-msg');
    if (entered === config.code) {
      err.textContent = '';
      showScreen('final');
      launchConfetti();
    } else {
      err.textContent = 'Код не подходит, проверь цифры!';
    }
  };
}