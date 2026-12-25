const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const PLAYERS = new Array(
  { id: 0, shape: 'square', color: '#3b82f6', isAI: false },
  { id: 1, shape: 'circle', color: '#ef4444', isAI: true },
  { id: 2, shape: 'triangle', color: '#eab308', isAI: true },
  { id: 3, shape: 'cross', color: '#a855f7', isAI: true },
  { id: 4, shape: 'diamond', color: '#ec4899', isAI: true },
  { id: 5, shape: 'dot', color: '#06b6d4', isAI: true },
  { id: 6, shape: 'square', color: '#f97316', isAI: true },
  { id: 7, shape: 'circle', color: '#14b8a6', isAI: true },
  { id: 8, shape: 'triangle', color: '#84cc16', isAI: true },
  { id: 9, shape: 'diamond', color: '#f43f5e', isAI: true }
);

let bases = new Array(), units = new Array(), queues = new Array(), trees = new Array(), flowers = new Array();
let selected = null, mouse = { x: 0, y: 0 }, gameOver = false, lastT = 0, aiT = 0, stepT = 0, matchTime = 0, countdown = 3;

function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
window.addEventListener('resize', resize);
resize();

function formatTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(Math.floor(sec % 60)).padStart(2, '0');
  return `${m}:${s}`;
}

function checkGameEnd() {
  if (gameOver) return;
  const alive = new Set();
  bases.forEach(b => { if (b.owner !== -1) alive.add(b.owner); });
  units.forEach(u => { if (u.owner !== -1) alive.add(u.owner); });
  queues.forEach(q => { if (q.owner !== -1) alive.add(q.owner); });

  if (!alive.has(0) || (alive.size === 1 && alive.has(0))) {
    gameOver = true;
    document.getElementById('result-text').textContent = alive.has(0) ? '🏆 Победа!' : '💀 Поражение!';
    document.getElementById('time-text').textContent = 'Время игры: ' + formatTime(matchTime);
    document.getElementById('overlay').classList.remove('hidden');
  }
}

function initGame() {
  gameOver = false; selected = null; matchTime = 0; countdown = 3;
  bases = new Array(); units = new Array(); queues = new Array();
  document.getElementById('overlay').classList.add('hidden');

  const cdEl = document.getElementById('countdown');
  if (cdEl) {
    cdEl.textContent = '3';
    cdEl.classList.remove('hidden');
  }

  const botSel = document.getElementById('bot-count');
  const castleSel = document.getElementById('castle-count');
  const botCount = parseInt(botSel.value, 10) || 3;
  const totalPlayers = botCount + 1;
  let count = parseInt(castleSel.value, 10) || 10;

  if (count < totalPlayers) {
    count = totalPlayers;
    castleSel.value = String(count);
  }

  const cols = canvas.width > canvas.height ? 5 : 4;
  const rows = Math.ceil(count / cols);
  const startY = 105;
  const usableW = Math.max(200, canvas.width - 110);
  const usableH = Math.max(200, canvas.height - startY - 55);
  const cellW = usableW / cols;
  const cellH = usableH / rows;

  const slots = new Array();
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const jitterX = (Math.random() - 0.5) * cellW * 0.45;
      const jitterY = (Math.random() - 0.5) * cellH * 0.45;
      const x = 55 + cellW * (c + 0.5) + jitterX;
      const y = startY + cellH * (r + 0.5) + jitterY;
      slots.push({ x, y });
    }
  }

  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = slots.at(i);
    slots[i] = slots.at(j);
    slots[j] = tmp;
  }

  for (let i = 0; i < count && i < slots.length; i++) {
    const owner = i < totalPlayers ? i : -1;
    bases.push({
      x: slots.at(i).x,
      y: slots.at(i).y,
      owner: owner,
      troops: owner === -1 ? 8 + Math.floor(Math.random() * 8) : 15,
      timer: 0
    });
  }

  trees = Array.from({ length: 45 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: 14 + Math.random() * 12
  })).filter(t => bases.every(b => Math.hypot(b.x - t.x, b.y - t.y) > 65));

  flowers = Array.from({ length: 90 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    c: Math.random() > 0.5 ? '#fde047' : '#ffffff'
  }));
}

function sendCrowd(from, to) {
  if (from === to || from.troops < 2) return;
  const count = Math.floor(from.troops / 2);
  from.troops -= count;
  queues.push({ from, to, owner: from.owner, left: count, timer: 0 });
}

function update(dt) {
  if (gameOver) return;
  if (countdown > 0) {
    countdown = Math.max(0, countdown - dt);
    const cdEl = document.getElementById('countdown');
    if (cdEl) {
      if (countdown > 0) {
        cdEl.textContent = Math.ceil(countdown);
      } else {
        cdEl.classList.add('hidden');
      }
    }
    return;
  }

  matchTime += dt;
  const diff = document.getElementById('difficulty').value;
  const spawnRate = diff === 'easy' ? 1.4 : diff === 'med' ? 1.1 : 0.85;
  const aiRate = diff === 'easy' ? 3.5 : diff === 'med' ? 2.2 : 1.3;
  const activeCount = (parseInt(document.getElementById('bot-count').value, 10) || 3) + 1;

  bases.forEach(b => {
    if (b.owner !== -1 && b.troops < 60 && (b.timer += dt) >= spawnRate) { b.timer = 0; b.troops++; }
  });

  for (let i = queues.length - 1; i >= 0; i--) {
    const q = queues.at(i);
    if (q.from.owner !== q.owner) {
      queues.splice(i, 1);
      checkGameEnd();
      continue;
    }
    q.timer -= dt;
    while (q.timer <= 0 && q.left > 0) {
      q.left--; q.timer += 0.085;
      const a = Math.atan2(q.to.y - q.from.y, q.to.x - q.from.x) + (Math.random() - 0.5) * 1.1;
      const d = 18 + Math.random() * 14;
      units.push({ x: q.from.x + Math.cos(a) * d, y: q.from.y + Math.sin(a) * d, to: q.to, owner: q.owner, spd: 43.4 + Math.random() * 9.8, wob: Math.random() * 6 });
    }
    if (q.left <= 0) queues.splice(i, 1);
  }

  if (units.length > 0 && (stepT -= dt) <= 0) {
    if (typeof playMarchSound === 'function') playMarchSound();
    stepT = Math.max(0.16, 0.35 - units.length * 0.0025);
  }

  for (let i = units.length - 1; i >= 0; i--) {
    const u = units.at(i), dx = u.to.x - u.x, dy = u.to.y - u.y, dist = Math.hypot(dx, dy);
    if (dist < 24) {
      if (u.to.owner === u.owner) {
        u.to.troops++;
      } else if (--u.to.troops < 0) {
        u.to.owner = u.owner;
        u.to.troops = 1;
        if (typeof playCaptureSound === 'function') playCaptureSound();
      }
      units.splice(i, 1);
      checkGameEnd();
    } else {
      u.wob += dt * 7;
      const nx = dx / dist, ny = dy / dist, s = Math.sin(u.wob) * 10;
      u.x += (nx * u.spd - ny * s) * dt;
      u.y += (ny * u.spd + nx * s) * dt;
    }
  }

  if ((aiT += dt) >= aiRate) {
    aiT = 0;
    PLAYERS.slice(1, activeCount).forEach(bot => {
      const my = bases.filter(b => b.owner === bot.id && b.troops >= 10);
      const targets = bases.filter(b => b.owner !== bot.id);
      if (!my.length || !targets.length) return;
      const from = my.at(Math.floor(Math.random() * my.length));
      targets.sort((a, b) => (a.troops + Math.hypot(a.x - from.x, a.y - from.y) * 0.05) - (b.troops + Math.hypot(b.x - from.x, b.y - from.y) * 0.05));
      sendCrowd(from, targets.at(0));
    });
  }
}

function loop(ts) {
  update(Math.min(0.05, (ts - lastT) / 1000 || 0));
  lastT = ts; draw(); requestAnimationFrame(loop);
}

canvas.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
canvas.addEventListener('mousedown', e => {
  if (typeof initAudio === 'function') initAudio();
  if (countdown > 0) return;
  const hit = bases.find(b => Math.hypot(b.x - e.clientX, b.y - e.clientY) < 40);
  if (hit && !selected && hit.owner === 0) selected = hit;
  else { if (hit && selected && selected !== hit && selected.owner === 0) sendCrowd(selected, hit); selected = null; }
});

initGame();
requestAnimationFrame(loop);
