import { COLORS, FONT } from '../config.js';
import { sorties, sortieStageCount } from '../data/catalog.js';
import { sortieState } from '../progression.js';
import { alpha } from '../utils.js';
import { drawButton, drawOrnamentRule, drawPanel, roundedRect } from './canvas-tools.js';

export function drawContractsPanel(ctx, hitboxes, run, width, height) {
  const x = 36;
  const y = 76;
  const w = width - 72;
  const h = height - 104;
  drawPanel(ctx, x, y, w, h, { fill: 'rgba(9,14,26,0.94)', radius: 18, shadow: 24 });

  ctx.fillStyle = COLORS.ivory;
  ctx.font = `800 26px ${FONT.display}`;
  ctx.textAlign = 'left';
  ctx.fillText('Sortie Board', x + 28, y + 40);
  ctx.fillStyle = COLORS.verdigris;
  ctx.font = `700 11px ${FONT.body}`;
  ctx.fillText(`9 cultural contracts · ${sortieStageCount} real stages · up to 3 active · rewards pay fuel, stores, hull, data and brass`, x + 30, y + 61);
  drawButton(ctx, hitboxes, x + w - 98, y + 18, 72, 32, 'CLOSE', { type: 'close-overlay' });
  drawOrnamentRule(ctx, x + 28, y + 72, w - 56);

  const cardW = (w - 78) / 2;
  const cardH = 102;
  const startY = y + 88;
  sorties.forEach((sortie, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const cx = x + 28 + col * (cardW + 22);
    const cy = startY + row * (cardH + 10);
    const state = sortieState(run, sortie);
    const locked = !state.unlocked;
    roundedRect(ctx, cx, cy, cardW, cardH, 10);
    ctx.fillStyle = state.completed
      ? 'rgba(41,88,62,0.34)'
      : state.accepted
        ? 'rgba(34,86,86,0.34)'
        : locked
          ? 'rgba(50,48,52,0.32)'
          : 'rgba(28,35,49,0.78)';
    ctx.fill();
    ctx.strokeStyle = state.completed ? alpha(COLORS.good, 0.62) : state.accepted ? alpha(COLORS.verdigris, 0.68) : alpha(COLORS.brass, locked ? 0.14 : 0.38);
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = state.completed ? COLORS.good : state.accepted ? COLORS.verdigris : locked ? COLORS.dim : COLORS.brassBright;
    ctx.font = `800 13px ${FONT.body}`;
    ctx.fillText(`${index + 1}. ${sortie.name}`, cx + 14, cy + 21);
    ctx.fillStyle = alpha(COLORS.ivory, 0.55);
    ctx.font = `600 9px ${FONT.body}`;
    ctx.fillText(sortie.giver, cx + 14, cy + 37);

    let oy = cy + 54;
    for (const objective of state.objectives) {
      const p = objective.progress;
      ctx.fillStyle = p.done ? COLORS.good : alpha(COLORS.ivory, 0.72);
      ctx.font = `600 10px ${FONT.body}`;
      ctx.fillText(`${p.done ? '◆' : '◇'} ${objective.label}`, cx + 16, oy);
      ctx.fillStyle = p.done ? COLORS.good : COLORS.brassBright;
      ctx.font = `800 10px ${FONT.mono}`;
      ctx.textAlign = 'right';
      ctx.fillText(`${p.value}/${p.target}`, cx + cardW - 106, oy);
      ctx.textAlign = 'left';
      oy += 15;
    }

    ctx.fillStyle = alpha(COLORS.ivory, 0.48);
    ctx.font = `600 8px ${FONT.body}`;
    const reward = Object.entries(sortie.reward).map(([k, v]) => `+${v} ${k}`).join(' · ');
    ctx.fillText(reward, cx + 16, cy + 94);

    const bx = cx + cardW - 88;
    if (state.completed) {
      drawButton(ctx, hitboxes, bx, cy + 12, 72, 26, 'COMPLETE', null, { disabled: true, hot: true });
    } else if (state.accepted) {
      drawButton(ctx, hitboxes, bx, cy + 12, 72, 26, 'ACTIVE', null, { disabled: true, hot: true });
    } else if (locked) {
      drawButton(ctx, hitboxes, bx, cy + 12, 72, 26, `LOCK ${sortie.unlockSorties}`, null, { disabled: true });
    } else {
      drawButton(ctx, hitboxes, bx, cy + 12, 72, 26, 'ACCEPT', { type: 'accept-sortie', sortie: sortie.id });
    }
  });

  ctx.fillStyle = alpha(COLORS.ivory, 0.48);
  ctx.font = `600 10px ${FONT.body}`;
  ctx.fillText(`${run.acceptedSorties.length}/3 active · ${run.completedSorties.length}/9 complete. Later sorties unlock through completed work, not purchase.`, x + 30, y + h - 20);
}
