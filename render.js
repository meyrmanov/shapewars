function getScale() {
  const byW = viewW / 950;
  const byH = viewH / 580;
  return Math.max(0.55, Math.min(1, byW, byH));
}


function drawShape(shape, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  if (shape === 'square') {
    ctx.rect(x - s, y - s, s * 2, s * 2);
  } else if (shape === 'circle') {
    ctx.arc(x, y, s, 0, Math.PI * 2);
  } else if (shape === 'triangle') {
    ctx.moveTo(x, y - s * 1.2);
    ctx.lineTo(x + s * 1.1, y + s);
    ctx.lineTo(x - s * 1.1, y + s);
    ctx.closePath();
  } else if (shape === 'diamond') {
    ctx.moveTo(x, y - s * 1.2); ctx.lineTo(x + s * 1.1, y);
    ctx.lineTo(x, y + s * 1.2); ctx.lineTo(x - s * 1.1, y);
    ctx.closePath();
  } else if (shape === 'cross') {
    const t = s * 0.45;
    ctx.moveTo(x - t, y - s); ctx.lineTo(x + t, y - s);
    ctx.lineTo(x + t, y - t); ctx.lineTo(x + s, y - t);
    ctx.lineTo(x + s, y + t); ctx.lineTo(x + t, y + t);
    ctx.lineTo(x + t, y + s); ctx.lineTo(x - t, y + s);
    ctx.lineTo(x - t, y + t); ctx.lineTo(x - s, y + t);
    ctx.lineTo(x - s, y - t); ctx.lineTo(x - t, y - t);
    ctx.closePath();
  } else {
    ctx.arc(x, y, s * 0.75, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.stroke();
}

function drawPowerPie() {
  const sc = getScale();
  const totals = new Array(PLAYERS.length).fill(0);
  bases.forEach(b => { if (b.owner >= 0) totals[b.owner] += b.troops; });
  units.forEach(u => { if (u.owner >= 0) totals[u.owner] += 1; });
  queues.forEach(q => { if (q.owner >= 0) totals[q.owner] += q.left; });

  const sum = totals.reduce((a, b) => a + b, 0);
  const cx = 34 * sc + 8, cy = 34 * sc + 8, r = 26 * sc;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.fill();

  if (sum > 0) {
    let start = -Math.PI / 2;
    for (let i = 0; i < PLAYERS.length; i++) {
      if (totals[i] <= 0) continue;
      const slice = (totals[i] / sum) * Math.PI * 2;
      ctx.fillStyle = PLAYERS[i].color;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, start + slice);
      ctx.closePath();
      ctx.fill();
      start += slice;
    }
  }

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
}

function draw() {
  const sc = getScale();
  ctx.fillStyle = '#3f7d32';
  ctx.fillRect(0, 0, viewW, viewH);

  flowers.forEach(f => {
    ctx.fillStyle = f.c;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 2.2 * sc, 0, Math.PI * 2);
    ctx.fill();
  });

  if (selected && selected.owner === 0) {
    ctx.beginPath();
    ctx.moveTo(selected.x, selected.y);
    ctx.lineTo(mouse.x, mouse.y);
    ctx.strokeStyle = 'rgba(253,224,71,0.75)';
    ctx.lineWidth = 3.5 * sc;
    ctx.setLineDash(new Array(10, 8));
    ctx.stroke();
    ctx.setLineDash(new Array());
  }

  bases.forEach(b => {
    const neu = b.owner === -1;
    const col = neu ? '#94a3b8' : PLAYERS[b.owner].color;
    if (selected === b) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, 42 * sc, 0, Math.PI * 2);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.5 * sc;
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(b.x, b.y + 22 * sc, 32 * sc, 11 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#64748b';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.fillRect(b.x - 22 * sc, b.y - 13 * sc, 44 * sc, 30 * sc);
    ctx.strokeRect(b.x - 22 * sc, b.y - 13 * sc, 44 * sc, 30 * sc);

    for (let i = -20; i <= 12; i += 14) {
      ctx.fillRect(b.x + i * sc, b.y - 20 * sc, 8 * sc, 7 * sc);
      ctx.strokeRect(b.x + i * sc, b.y - 20 * sc, 8 * sc, 7 * sc);
    }

    ctx.strokeStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(b.x, b.y - 20 * sc);
    ctx.lineTo(b.x, b.y - 48 * sc);
    ctx.stroke();

    ctx.fillStyle = col;
    ctx.fillRect(b.x, b.y - 48 * sc, 28 * sc, 18 * sc);
    ctx.strokeStyle = '#1e293b';
    ctx.strokeRect(b.x, b.y - 48 * sc, 28 * sc, 18 * sc);

    if (!neu) drawShape(PLAYERS[b.owner].shape, b.x + 14 * sc, b.y - 39 * sc, 5 * sc, '#ffffff');

    ctx.fillStyle = 'rgba(15,23,42,0.85)';
    ctx.fillRect(b.x - 16 * sc, b.y - 8 * sc, 32 * sc, 17 * sc);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.round(12 * sc)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(Math.floor(b.troops), b.x, b.y);
  });

  units.forEach(u => {
    const p = PLAYERS[u.owner];
    ctx.fillStyle = p.color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(u.x, u.y, 6.5 * sc, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawShape(p.shape, u.x, u.y, 3 * sc, '#ffffff');
  });

  trees.forEach(t => {
    ctx.fillStyle = '#1e4620';
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.r * sc, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d6a30';
    ctx.beginPath();
    ctx.arc(t.x - t.r * 0.25 * sc, t.y - t.r * 0.25 * sc, t.r * 0.65 * sc, 0, Math.PI * 2);
    ctx.fill();
  });

  drawPowerPie();
}
