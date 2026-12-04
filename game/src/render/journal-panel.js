import { COLORS, FONT } from '../config.js';
import { feats } from '../data/feats.js';
import { alpha, formatDay } from '../utils.js';
import { drawOrnamentRule, drawPanel, drawWrapped, roundedRect, drawButton } from './canvas-tools.js';

const toneColor = {
  ivory: COLORS.ivory,
  dim: COLORS.dim,
  brass: COLORS.brassBright,
  verdigris: COLORS.verdigris,
  discovery: COLORS.brassBright,
  complete: COLORS.good,
  feat: COLORS.mangosteen,
  danger: COLORS.danger,
  mangosteen: COLORS.mangosteen,
};

export function drawJournalPanel(ctx, hitboxes, run, width, height) {
  const x = 36;
  const y = 76;
  const w = width - 72;
  const h = height - 104;
  drawPanel(ctx, x, y, w, h, { fill: 'rgba(9,14,26,0.94)', radius: 18, shadow: 24 });

  ctx.fillStyle = COLORS.ivory;
  ctx.font = `800 26px ${FONT.display}`;
  ctx.textAlign = 'left';
  ctx.fillText('Expedition Journal', x + 28, y + 40);
  ctx.fillStyle = COLORS.verdigris;
  ctx.font = `700 11px ${FONT.body}`;
  ctx.fillText(`${run.feats.length}/36 feats earned · ${run.stats.logEntries} handwritten log entries · ${run.stats.samplesTaken} samples in the hold`, x + 30, y + 61);
  drawButton(ctx, hitboxes, x + w - 98, y + 18, 72, 32, 'CLOSE', { type: 'close-overlay' });
  drawOrnamentRule(ctx, x + 28, y + 72, w - 56);

  const gridX = x + 28;
  const gridY = y + 90;
  const cellW = 101;
  const cellH = 68;
  ctx.fillStyle = COLORS.brassBright;
  ctx.font = `800 10px ${FONT.body}`;
  ctx.fillText('36 EXPEDITION FEATS', gridX, gridY - 8);
  feats.forEach((feat, index) => {
    const col = index % 6;
    const row = Math.floor(index / 6);
    const cx = gridX + col * (cellW + 5);
    const cy = gridY + row * (cellH + 5);
    const earned = run.feats.includes(feat.id);
    roundedRect(ctx, cx, cy, cellW, cellH, 8);
    ctx.fillStyle = earned ? alpha(COLORS.mangosteen, 0.28) : 'rgba(22,29,42,0.62)';
    ctx.fill();
    ctx.strokeStyle = earned ? alpha(COLORS.brassBright, 0.72) : alpha(COLORS.ivory, 0.12);
    ctx.stroke();
    ctx.fillStyle = earned ? COLORS.brassBright : alpha(COLORS.ivory, 0.34);
    ctx.font = `800 13px ${FONT.display}`;
    ctx.fillText(earned ? '◆' : '◇', cx + 9, cy + 18);
    ctx.font = `800 8px ${FONT.body}`;
    const nameLines = feat.name.toUpperCase().split(' ');
    nameLines.slice(0, 2).forEach((part, i) => ctx.fillText(part, cx + 9, cy + 34 + i * 10));
    ctx.fillStyle = earned ? alpha(COLORS.ivory, 0.62) : alpha(COLORS.ivory, 0.25);
    ctx.font = `500 7px ${FONT.body}`;
    ctx.fillText(earned ? formatDay(run.featLog[feat.id] || run.day) : 'unearned', cx + 9, cy + 61);
  });

  const logX = gridX + 6 * (cellW + 5) + 18;
  const logW = x + w - logX - 28;
  drawPanel(ctx, logX, gridY, logW, h - 122, { fill: 'rgba(16,24,39,0.7)', radius: 12, shadow: 6 });
  ctx.fillStyle = COLORS.brassBright;
  ctx.font = `800 10px ${FONT.body}`;
  ctx.fillText('WHAT WAS FOUND · LATEST FIRST', logX + 16, gridY + 24);
  let yy = gridY + 48;
  for (const entry of run.log.slice(0, 10)) {
    const color = toneColor[entry.tone] || COLORS.ivory;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(logX + 19, yy - 4, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = alpha(COLORS.ivory, 0.48);
    ctx.font = `700 8px ${FONT.mono}`;
    ctx.fillText(formatDay(entry.day), logX + 30, yy);
    ctx.fillStyle = color;
    ctx.font = `600 10px ${FONT.body}`;
    const lines = drawWrapped(ctx, entry.text, logX + 82, yy, logW - 100, 11, 3);
    yy += Math.max(30, lines * 11 + 11);
  }

  ctx.fillStyle = alpha(COLORS.ivory, 0.46);
  ctx.font = `600 9px ${FONT.body}`;
  ctx.fillText('Feats are evaluated by the live expedition state: scans, storms, distance, upgrades, ports, low-fuel finishes, hidden reveals and the final return.', gridX, y + h - 20);
}
