/* Render a GFM table to a PNG (canvas, 2x, dark high-contrast so it reads on
   both X light and dark backgrounds). Returns a dataURL. */
function wrapText(ctx, text, maxW) {
  const lines = [];
  let cur = '';
  for (const ch of String(text)) {
    if (ctx.measureText(cur + ch).width > maxW && cur) { lines.push(cur); cur = ch; }
    else cur += ch;
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [''];
}
export function renderTablePng(rows, opts = {}) {
  const scale = 2;
  const W = 1200;
  const padX = 22, padY = 16, fontSize = 30, lineH = 40;
  const font = (bold) => (bold ? '700 ' : '400 ') + fontSize + 'px -apple-system,"PingFang SC","Microsoft YaHei",sans-serif';
  const meas = document.createElement('canvas').getContext('2d');
  const cols = Math.max(...rows.map((r) => r.length));
  /* column widths by content, capped, then normalized to W */
  const raw = Array.from({ length: cols }, (_, c) => {
    meas.font = font(c === 0);
    const max = Math.max(...rows.map((r) => meas.measureText(r[c] || '').width));
    return Math.min(Math.max(max + padX * 2, 150), 520);
  });
  const total = raw.reduce((a, b) => a + b, 0);
  const widths = raw.map((w) => Math.round(w / total * W));
  widths[cols - 1] += W - widths.reduce((a, b) => a + b, 0);

  const laid = rows.map((r, ri) => {
    meas.font = font(ri === 0);
    const cells = Array.from({ length: cols }, (_, c) => wrapText(meas, r[c] || '', widths[c] - padX * 2));
    const h = Math.max(...cells.map((l) => l.length)) * lineH + padY * 2;
    return { cells, h, head: ri === 0 };
  });
  const H = laid.reduce((a, r) => a + r.h, 0);
  const canvas = document.createElement('canvas');
  const effScale = Math.min(scale, 15000 / Math.max(H, 1)); /* canvas height cap for very long tables */
  canvas.width = W * effScale; canvas.height = H * effScale;
  const ctx = canvas.getContext('2d');
  ctx.scale(effScale, effScale);
  ctx.fillStyle = '#10141c'; ctx.fillRect(0, 0, W, H);
  let y = 0;
  laid.forEach((row, ri) => {
    if (row.head) { ctx.fillStyle = '#1d9bf0'; ctx.fillRect(0, y, W, row.h); }
    else if (ri % 2 === 0) { ctx.fillStyle = '#171d29'; ctx.fillRect(0, y, W, row.h); }
    let x = 0;
    row.cells.forEach((lines, c) => {
      ctx.font = font(row.head);
      ctx.fillStyle = row.head ? '#ffffff' : '#e8edf5';
      ctx.textBaseline = 'top';
      lines.forEach((ln, li) => ctx.fillText(ln, x + padX, y + padY + li * lineH));
      x += widths[c];
      ctx.strokeStyle = 'rgba(255,255,255,.14)';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + row.h); ctx.stroke();
    });
    ctx.strokeStyle = 'rgba(255,255,255,.14)';
    ctx.beginPath(); ctx.moveTo(0, y + row.h); ctx.lineTo(W, y + row.h); ctx.stroke();
    y += row.h;
  });
  return canvas.toDataURL('image/png');
}
