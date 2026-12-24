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
  } else if (shape === 'cross') {
    const t = s * 0.45;
    ctx.moveTo(x - t, y - s); ctx.lineTo(x + t, y - s);
    ctx.lineTo(x + t, y - t); ctx.lineTo(x + s, y - t);
    ctx.lineTo(x + s, y + t); ctx.lineTo(x + t, y + t);
    ctx.lineTo(x + t, y + s); ctx.lineTo(x - t, y + s);
    ctx.lineTo(x - t, y + t); ctx.lineTo(x - s, y + t);
    ctx.lineTo(x - s, y - t); ctx.lineTo(x - t, y - t);
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();
}

function drawPowerPie() {
  const totals = new Array(0, 0, 0, 0);
  bases.forEach(b => { if (b.owner >= 0) totals[b.owner] += b.troops; });
  units.forEach(u => { if (u.owner >= 0) totals[u.owner] += 1; });
  queues.forEach(q => { if (q.owner >= 0) totals[q.owner] += q.left; });

  const sum = totals.reduce((a, b) => a + b, 0);
  const cx = 48, cy = 48, r = 32;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 5, 0, Math.PI * 2);
  ctx.fill();

  if (sum > 0) {
    let start = -Math.PI / 2;
    for (let i = 0; i < 4; i++) {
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
  ctx.fillStyle = '#3f7d32';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  flowers.forEach(f => {
    ctx.fillStyle = f.c;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });

  if (selected && selected.owner === 0) {
    ctx.beginPath();
    ctx.moveTo(selected.x, selected.y);
    ctx.lineTo(mouse.x, mouse.y);
    ctx.strokeStyle = 'rgba(253,224,71,0.75)';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  bases.forEach(b => {
    const neu = b.owner === -1;
    const col = neu ? '#94a3b8' : PLAYERS[b.owner].color;
    if (selected === b) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, 48, 0, Math.PI * 2);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(b.x, b.y + 26, 38, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#64748b';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.fillRect(b.x - 26, b.y - 16, 52, 36);
    ctx.strokeRect(b.x - 26, b.y - 16, 52, 36);

    for (let i = -24; i <= 14; i += 16) {
      ctx.fillRect(b.x + i, b.y - 24, 10, 8);
      ctx.strokeRect(b.x + i, b.y - 24, 10, 8);
    }

    ctx.strokeStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(b.x, b.y - 24);
    ctx.lineTo(b.x, b.y - 56);
    ctx.stroke();

    ctx.fillStyle = col;
    ctx.fillRect(b.x, b.y - 56, 32, 22);
    ctx.strokeStyle = '#1e293b';
    ctx.strokeRect(b.x, b.y - 56, 32, 22);

    if (!neu) drawShape(PLAYERS[b.owner].shape, b.x + 16, b.y - 45, 6, '#ffffff');

    ctx.fillStyle = 'rgba(15,23,42,0.85)';
    ctx.fillRect(b.x - 18, b.y - 10, 36, 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px sans-serif';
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
    ctx.arc(u.x, u.y, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawShape(p.shape, u.x, u.y, 3.5, '#ffffff');
  });

  trees.forEach(t => {
    ctx.fillStyle = '#1e4620';
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d6a30';
    ctx.beginPath();
    ctx.arc(t.x - t.r * 0.25, t.y - t.r * 0.25, t.r * 0.65, 0, Math.PI * 2);
    ctx.fill();
  });

  drawPowerPie();
}
