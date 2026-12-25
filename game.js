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
let selected = null, mouse = { x: 0, y: 0 }, gameOver = false, lastT = 0, aiT = 0, stepT = 0, matchTime = 0;

function populateSelects() {
  const cSel = document.getElementById('castle-count');
  for (let i = 5; i <= 20; i++) cSel.add(new Option(i, i, i === 10, i === 10));
  const bSel = document.getElementById('bot-count');
  for (let i = 1; i <= 9; i++) bSel.add(new Option(i, i, i === 3, i === 3));
}
populateSelects();

function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
window.addEventListener('resize', resize);
resize();

function formatTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(Math.floor(sec % 60)).padStart(2, '0');
  return `${m}:${s}`;
}

function initGame() {
  gameOver = false; selected = null; matchTime = 0;
  bases = new Array(); units = new Array(); queues = new Array();
  document.getElementById('overlay').classList.add('hidden');

  const botCount = parseInt(document.getElementById('bot-count').value, 10);
  const totalPlayers = botCount + 1;
  const count = Math.max(totalPlayers, parseInt(document.getElementById('castle-count').value, 10));

  trees = Array.from({ length: 65 }, () => ({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, r: 14 + Math.random() * 14 }));
  flowers = Array.from({ length: 120 }, () => ({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, c: Math.random() > 0.5 ? '#fde047' : '#ffffff' }));

  let minDist = 135;
  for (let tries = 0; bases.length < count && tries < 8000; tries++) {
    if (tries === 3000) minDist = 95;
    if (tries === 6000) minDist = 72;
    const x = 75 + Math.random() * Math.max(120, canvas.width - 150);
    const y = 115 + Math.random() * Math.max(120, canvas.height - 165);
    if (y < 110 || (x < 105 && y < 105)) continue; // Запрет спавна в зоне меню и диаграммы
    if (bases.every(b => Math.hypot(b.x - x, b.y - y) > minDist)) {
      const idx = bases.length;
      const owner = idx < totalPlayers ? idx : -1;
      bases.push({ x, y, owner, troops: owner === -1 ? 8 + Math.floor(Math.random() * 8) : 15, timer: 0 });
    }
  }
  trees = trees.filter(t => bases.every(b => Math.hypot(b.x - t.x, b.y - t.y) > 70));
}

function sendCrowd(from, to) {
  if (from === to || from.troops < 2) return;
  const count = Math.floor(from.troops / 2);
  from.troops -= count;
  queues.push({ from, to, owner: from.owner, left: count, timer: 0 });
}

function update(dt) {
  if (gameOver) return;
  matchTime += dt;
  const diff = document.getElementById('difficulty').value;
  const spawnRate = diff === 'easy' ? 1.4 : diff === 'med' ? 1.1 : 0.85;
  const aiRate = diff === 'easy' ? 3.5 : diff === 'med' ? 2.2 : 1.3;
  const activeCount = parseInt(document.getElementById('bot-count').value, 10) + 1;

  bases.forEach(b => {
    if (b.owner !== -1 && b.troops < 60 && (b.timer += dt) >= spawnRate) { b.timer = 0; b.troops++; }
  });

  for (let i = queues.length - 1; i >= 0; i--) {
    const q = queues.at(i);
    if (q.from.owner !== q.owner) { queues.splice(i, 1); continue; }
    q.timer -= dt;
    while (q.timer <= 0 && q.left > 0) {
      q.left--; q.timer += 0.06;
      const a = Math.atan2(q.to.y - q.from.y, q.to.x - q.from.x) + (Math.random() - 0.5) * 1.1;
      const d = 18 + Math.random() * 14;
      units.push({ x: q.from.x + Math.cos(a) * d, y: q.from.y + Math.sin(a) * d, to: q.to, owner: q.owner, spd: 62 + Math.random() * 14, wob: Math.random() * 6 });
    }
    if (q.left <= 0) queues.splice(i, 1);
  }

  if (units.length > 0 && (stepT -= dt) <= 0) {
    if (typeof playMarchSound === 'function') playMarchSound();
    stepT = Math.max(0.11, 0.25 - units.length * 0.002);
  }

  for (let i = units.length - 1; i >= 0; i--) {
    const u = units.at(i), dx = u.to.x - u.x, dy = u.to.y - u.y, dist = Math.hypot(dx, dy);
    if (dist < 24) {
      if (u.to.owner === u.owner) u.to.troops++;
      else if (--u.to.troops < 0) {
        u.to.owner = u.owner; u.to.troops = 1;
        if (typeof playCaptureSound === 'function') playCaptureSound();
        const alive = new Set(bases.concat(units).map(x => x.owner).filter(o => o !== -1));
        if (!alive.has(0) || alive.size === 1) {
          gameOver = true;
          document.getElementById('result-text').textContent = alive.has(0) ? '🏆 Победа!' : '💀 Поражение!';
          document.getElementById('time-text').textContent = 'Время игры: ' + formatTime(matchTime);
          document.getElementById('overlay').classList.remove('hidden');
        }
      }
      units.splice(i, 1);
    } else {
      u.wob += dt * 10;
      const nx = dx / dist, ny = dy / dist, s = Math.sin(u.wob) * 14;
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
  const hit = bases.find(b => Math.hypot(b.x - e.clientX, b.y - e.clientY) < 40);
  if (hit && !selected && hit.owner === 0) selected = hit;
  else { if (hit && selected && selected !== hit && selected.owner === 0) sendCrowd(selected, hit); selected = null; }
});

initGame();
requestAnimationFrame(loop);
