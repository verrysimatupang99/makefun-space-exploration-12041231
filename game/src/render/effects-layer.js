import { COLORS } from '../config.js';
import { effectAlpha } from '../effects.js';
import { alpha, clamp } from '../utils.js';

export function drawWorldEffects(ctx, run) {
  for (const effect of run.effects) {
    const t = effectAlpha(effect);
    if (t <= 0) continue;
    ctx.save();
    ctx.globalAlpha = t;
    if (effect.type === 'thrust' || effect.type === 'scan-mote' || effect.type === 'weather' || effect.type === 'burst') {
      ctx.fillStyle = effect.color || COLORS.brass;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, (effect.size || 3) * (0.5 + t), 0, Math.PI * 2);
      ctx.fill();
    } else if (effect.type === 'impact') {
      ctx.strokeStyle = effect.color || COLORS.danger;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, 18 + (1 - t) * 35, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(effect.x + Math.cos(a) * 9, effect.y + Math.sin(a) * 9);
        ctx.lineTo(effect.x + Math.cos(a) * (22 + (1 - t) * 20), effect.y + Math.sin(a) * (22 + (1 - t) * 20));
        ctx.stroke();
      }
    } else if (effect.type === 'discovery' || effect.type === 'sortie' || effect.type === 'sample') {
      const radius = 22 + (1 - t) * (effect.type === 'discovery' ? 130 : 80);
      ctx.strokeStyle = effect.color || COLORS.brassBright;
      ctx.lineWidth = effect.type === 'discovery' ? 4 : 3;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = alpha(COLORS.ivory, 0.5 * t);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, radius * 0.62, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawScanField(ctx, run, time) {
  if (!run.scanning.active && run.scanning.pulse <= 0) return;
  const ship = run.ship;
  const range = run.scanning.range || 265;
  const pulse = (run.scanning.pulse % 1.4) / 1.4;
  ctx.save();
  ctx.strokeStyle = alpha(COLORS.verdigris, run.scanning.active ? 0.38 : 0.16);
  ctx.lineWidth = 1.6;
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  ctx.arc(ship.x, ship.y, range, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  if (run.scanning.active) {
    ctx.strokeStyle = alpha(COLORS.brassBright, 0.55 * (1 - pulse));
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(ship.x, ship.y, range * pulse, 0, Math.PI * 2);
    ctx.stroke();
    const sweep = time / 420;
    const gradient = ctx.createRadialGradient(ship.x, ship.y, 0, ship.x, ship.y, range);
    gradient.addColorStop(0, alpha(COLORS.verdigris, 0.08));
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(ship.x, ship.y);
    ctx.arc(ship.x, ship.y, range, sweep, sweep + 0.34);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
