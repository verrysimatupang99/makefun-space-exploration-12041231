import { COLORS, FONT } from '../config.js';
import { upgrades } from '../data/upgrades.js';
import { shipCapabilities, upgradeLockedReason } from '../economy.js';
import { alpha, formatNumber } from '../utils.js';
import { drawButton, drawOrnamentRule, drawPanel, roundedRect } from './canvas-tools.js';

export function drawOutfittingPanel(ctx, hitboxes, run, width, height) {
  const x = 36;
  const y = 76;
  const w = width - 72;
  const h = height - 104;
  const caps = shipCapabilities(run);
  drawPanel(ctx, x, y, w, h, { fill: 'rgba(9,14,26,0.94)', radius: 18, shadow: 24 });

  ctx.fillStyle = COLORS.ivory;
  ctx.font = `800 26px ${FONT.display}`;
  ctx.textAlign = 'left';
  ctx.fillText('Karang Shipwright Outfitting', x + 28, y + 40);
  ctx.fillStyle = COLORS.verdigris;
  ctx.font = `700 11px ${FONT.body}`;
  ctx.fillText(`12 original upgrades · fitted ${run.upgrades.length}/12 · brass ${formatNumber(run.resources.brass)} · scan ${Math.round(caps.scanRange)} · fuel cap ${Math.round(caps.fuelCap)}`, x + 30, y + 61);
  drawButton(ctx, hitboxes, x + w - 98, y + 18, 72, 32, 'CLOSE', { type: 'close-overlay' });
  drawOrnamentRule(ctx, x + 28, y + 72, w - 56);

  const cardW = (w - 100) / 3;
  const cardH = 112;
  const startY = y + 88;
  upgrades.forEach((upgrade, index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const cx = x + 28 + col * (cardW + 18);
    const cy = startY + row * (cardH + 12);
    const fitted = run.upgrades.includes(upgrade.id);
    const reason = upgradeLockedReason(run, upgrade);
    const affordable = !reason;

    const familyColor = {
      fuel: COLORS.ember,
      hull: COLORS.hibiscus,
      sail: COLORS.verdigris,
      scanner: COLORS.mangosteen,
      stores: COLORS.good,
      navigation: COLORS.brass,
    }[upgrade.family] || COLORS.brass;

    roundedRect(ctx, cx, cy, cardW, cardH, 10);
    ctx.fillStyle = fitted ? 'rgba(41,88,62,0.32)' : 'rgba(25,33,48,0.78)';
    ctx.fill();
    ctx.strokeStyle = alpha(familyColor, fitted ? 0.72 : 0.38);
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = familyColor;
    ctx.font = `800 9px ${FONT.body}`;
    ctx.fillText(upgrade.family.toUpperCase(), cx + 14, cy + 18);
    ctx.fillStyle = COLORS.ivory;
    ctx.font = `800 13px ${FONT.body}`;
    ctx.fillText(upgrade.name, cx + 14, cy + 39);
    ctx.fillStyle = alpha(COLORS.ivory, 0.66);
    ctx.font = `500 10px ${FONT.body}`;
    const words = upgrade.summary.split(' ');
    let line = '';
    let yy = cy + 57;
    for (const word of words) {
      if (ctx.measureText(line + word).width > cardW - 28) {
        ctx.fillText(line, cx + 14, yy);
        yy += 13;
        line = '';
      }
      line += `${word} `;
    }
    ctx.fillText(line, cx + 14, yy);

    ctx.fillStyle = fitted ? COLORS.good : COLORS.brassBright;
    ctx.font = `800 11px ${FONT.mono}`;
    ctx.textAlign = 'right';
    ctx.fillText(fitted ? 'FITTED' : `${upgrade.cost} brass`, cx + cardW - 14, cy + 20);
    ctx.textAlign = 'left';

    if (!fitted && upgrade.requires) {
      ctx.fillStyle = alpha(COLORS.ivory, 0.42);
      ctx.font = `600 8px ${FONT.body}`;
      ctx.fillText(`after ${upgrades.find((u) => u.id === upgrade.requires)?.name || upgrade.requires}`, cx + 14, cy + 101);
    }
    drawButton(ctx, hitboxes, cx + cardW - 88, cy + 78, 72, 25, fitted ? 'FITTED' : 'FIT', { type: 'buy-upgrade', upgrade: upgrade.id }, { disabled: fitted || !affordable, hot: fitted });
  });

  ctx.fillStyle = alpha(COLORS.ivory, 0.48);
  ctx.font = `600 10px ${FONT.body}`;
  ctx.fillText('Shipwright effects are real: caps, burn factors, scan speed, braking, sensing distance, storm stability and slow food condensation all feed the simulation.', x + 30, y + h - 20);
}
