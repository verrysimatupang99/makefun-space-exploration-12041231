import { COLORS, CONTENT_LINE, FONT, WORLD } from '../config.js';
import { feats } from '../data/feats.js';
import { alpha, formatNumber } from '../utils.js';
import { drawButton, drawOrnamentRule, drawPanel, roundedRect } from './canvas-tools.js';

export function drawOutcomeScreen(ctx, hitboxes, run, width, height, time) {
  const outcome = run.outcome || {
    victory: false,
    title: 'Expedition Ended',
    subtitle: '',
    body: '',
  };
  ctx.save();
  ctx.fillStyle = outcome.victory ? 'rgba(9,24,22,0.48)' : 'rgba(20,9,14,0.55)';
  ctx.fillRect(0, 0, width, height);

  const panelW = Math.min(880, width - 80);
  const panelH = Math.min(600, height - 74);
  const x = width / 2 - panelW / 2;
  const y = height / 2 - panelH / 2;
  drawPanel(ctx, x, y, panelW, panelH, { fill: 'rgba(10,15,27,0.95)', radius: 22, shadow: 30, stroke: alpha(outcome.victory ? COLORS.good : COLORS.hibiscus, 0.58) });

  ctx.textAlign = 'center';
  ctx.fillStyle = outcome.victory ? COLORS.good : COLORS.hibiscus;
  ctx.font = `800 12px ${FONT.body}`;
  ctx.fillText(outcome.victory ? 'EXPEDITION COMPLETE' : 'EXPEDITION CLOSED', width / 2, y + 42);
  ctx.fillStyle = COLORS.ivory;
  ctx.font = `800 44px ${FONT.display}`;
  ctx.fillText(outcome.title, width / 2, y + 92);
  ctx.fillStyle = COLORS.brassBright;
  ctx.font = `700 14px ${FONT.body}`;
  ctx.fillText(outcome.subtitle, width / 2, y + 121);
  drawOrnamentRule(ctx, x + 78, y + 146, panelW - 156, outcome.victory ? COLORS.good : COLORS.hibiscus);

  ctx.fillStyle = alpha(COLORS.ivory, 0.8);
  ctx.font = `500 13px ${FONT.body}`;
  const words = outcome.body.split(' ');
  let line = '';
  let yy = y + 178;
  for (const word of words) {
    if (ctx.measureText(line + word).width > panelW - 170) {
      ctx.fillText(line, width / 2, yy);
      yy += 19;
      line = '';
    }
    line += `${word} `;
  }
  ctx.fillText(line, width / 2, yy);

  const statY = y + 250;
  const statW = (panelW - 116) / 5;
  const stats = [
    ['WONDERS', `${run.stats.scans}/27`, COLORS.good],
    ['SORTIES', `${run.completedSorties.length}/9`, COLORS.brass],
    ['FEATS', `${run.feats.length}/36`, COLORS.mangosteen],
    ['DATA', formatNumber(run.stats.dataEarned), COLORS.verdigris],
    ['DISTANCE', formatNumber(run.stats.distance), COLORS.hibiscus],
  ];
  stats.forEach(([label, value, color], i) => {
    const sx = x + 40 + i * (statW + 8);
    roundedRect(ctx, sx, statY, statW, 76, 12);
    ctx.fillStyle = alpha(color, 0.14);
    ctx.fill();
    ctx.strokeStyle = alpha(color, 0.42);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.font = `800 9px ${FONT.body}`;
    ctx.fillText(label, sx + statW / 2, statY + 20);
    ctx.fillStyle = COLORS.ivory;
    ctx.font = `800 20px ${FONT.mono}`;
    ctx.fillText(value, sx + statW / 2, statY + 49);
  });

  ctx.fillStyle = COLORS.brassBright;
  ctx.font = `800 10px ${FONT.body}`;
  ctx.fillText(CONTENT_LINE, width / 2, statY + 105);

  const earned = feats.filter((feat) => run.feats.includes(feat.id)).slice(-8);
  ctx.fillStyle = alpha(COLORS.ivory, 0.62);
  ctx.font = `600 10px ${FONT.body}`;
  const featText = earned.length ? `Latest feats: ${earned.map((feat) => feat.name).join(' · ')}` : 'No feats yet: the next expedition can still make its mark.';
  ctx.fillText(featText, width / 2, statY + 132);

  ctx.fillStyle = alpha(COLORS.ivory, 0.56);
  ctx.font = `500 11px ${FONT.body}`;
  const lastFinds = run.log.slice(0, 2).map((entry) => entry.text.replace(/^CHARTED /, '').slice(0, 92)).filter(Boolean);
  lastFinds.forEach((text, i) => ctx.fillText(`“${text}${text.length >= 92 ? '…' : ''}”`, width / 2, statY + 162 + i * 19));

  const by = y + panelH - 82;
  drawButton(ctx, hitboxes, width / 2 - 170, by, 150, 40, 'NEW EXPEDITION', { type: 'restart' }, { hot: true, size: 13 });
  drawButton(ctx, hitboxes, width / 2 + 20, by, 150, 40, 'TITLE SCREEN', { type: 'save-quit' }, { size: 13 });

  ctx.fillStyle = alpha(COLORS.ivory, 0.44);
  ctx.font = `600 9px ${FONT.body}`;
  ctx.fillText(`Campaign target: chart ${WORLD.campaignTarget} wonders then dock at Karang Luma before Day ${WORLD.deadlineDay}`, width / 2, y + panelH - 22);
  ctx.restore();
}
