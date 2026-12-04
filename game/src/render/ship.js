import { COLORS } from '../config.js';
import { alpha, clamp } from '../utils.js';

export function drawKiteship(ctx, run, time) {
  const ship = run.ship;
  const speed = Math.hypot(ship.vx, ship.vy);
  const burn = clamp(ship.burn * 1.4, 0, 1);

  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.heading);
  ctx.scale(1.18, 1.18);

  ctx.save();
  ctx.globalAlpha = 0.34;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(-4, 7, 34, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (burn > 0.03) {
    const flame = ctx.createRadialGradient(-31, 0, 2, -31, 0, 30 + burn * 18);
    flame.addColorStop(0, 'rgba(255, 245, 190, 0.95)');
    flame.addColorStop(0.3, alpha(COLORS.ember, 0.72));
    flame.addColorStop(1, 'rgba(66,166,154,0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-24, -6);
    ctx.quadraticCurveTo(-52 - burn * 18 - speed * 0.025, 0, -24, 6);
    ctx.closePath();
    ctx.fill();
  }

  // Crescent sail: the Purnama's unmistakable moon-wing silhouette.
  const sailGradient = ctx.createLinearGradient(-8, -40, 20, 36);
  sailGradient.addColorStop(0, '#f4e8ce');
  sailGradient.addColorStop(0.42, '#d4a24e');
  sailGradient.addColorStop(1, '#8c5b31');
  ctx.fillStyle = sailGradient;
  ctx.strokeStyle = alpha(COLORS.ivory, 0.66);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-2, -39);
  ctx.quadraticCurveTo(27, -24, 20, 2);
  ctx.quadraticCurveTo(27, 25, -2, 39);
  ctx.quadraticCurveTo(10, 18, 7, 0);
  ctx.quadraticCurveTo(10, -18, -2, -39);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = alpha(COLORS.voidDeep, 0.55);
  ctx.lineWidth = 1;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(5, i * 11);
    ctx.quadraticCurveTo(13, i * 9, 20, i * 5);
    ctx.stroke();
  }

  // Outrigger hull and brass prow.
  const hullGradient = ctx.createLinearGradient(-30, 0, 28, 0);
  hullGradient.addColorStop(0, '#1f6f70');
  hullGradient.addColorStop(0.55, '#42a69a');
  hullGradient.addColorStop(1, '#ffd37a');
  ctx.fillStyle = hullGradient;
  ctx.strokeStyle = '#f4e8ce';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(32, 0);
  ctx.lineTo(4, -10);
  ctx.lineTo(-25, -7);
  ctx.lineTo(-34, 0);
  ctx.lineTo(-25, 7);
  ctx.lineTo(4, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = alpha(COLORS.ivory, 0.58);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-15, -8);
  ctx.lineTo(-3, -31);
  ctx.moveTo(-15, 8);
  ctx.lineTo(-3, 31);
  ctx.stroke();

  ctx.fillStyle = COLORS.hibiscus;
  ctx.beginPath();
  ctx.arc(15, 0, 3.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.ivory;
  ctx.beginPath();
  ctx.arc(24, 0, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  if (ship.target) {
    ctx.save();
    ctx.strokeStyle = alpha(COLORS.verdigris, 0.42);
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 8]);
    ctx.beginPath();
    ctx.moveTo(ship.x, ship.y);
    ctx.lineTo(ship.target.x, ship.target.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = alpha(COLORS.brassBright, 0.8);
    ctx.beginPath();
    ctx.arc(ship.target.x, ship.target.y, 10 + Math.sin(time / 160) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
