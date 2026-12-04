import { COLORS } from '../config.js';
import { sectors } from '../data/catalog.js';
import { alpha, seededNoise } from '../utils.js';

function drawStarLayer(ctx, width, height, camera, layer, count, size, opacity) {
  const parallax = [0.12, 0.28, 0.48][layer];
  const tileW = width + 180;
  const tileH = height + 180;
  for (let i = 0; i < count; i += 1) {
    const nx = seededNoise(i, layer * 91, 7);
    const ny = seededNoise(i, layer * 91, 19);
    const twinkle = seededNoise(i, layer * 91, 31);
    let x = (nx * tileW - camera.x * parallax) % tileW;
    let y = (ny * tileH - camera.y * parallax) % tileH;
    if (x < 0) x += tileW;
    if (y < 0) y += tileH;
    x -= 90;
    y -= 90;
    const r = size * (0.45 + twinkle * 0.9);
    ctx.fillStyle = layer === 2 ? `rgba(244,232,206,${opacity * (0.5 + twinkle)})` : `rgba(126,185,190,${opacity * (0.4 + twinkle)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    if (layer === 2 && twinkle > 0.84) {
      ctx.strokeStyle = `rgba(244,232,206,${opacity * 0.42})`;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(x - r * 3, y);
      ctx.lineTo(x + r * 3, y);
      ctx.moveTo(x, y - r * 3);
      ctx.lineTo(x, y + r * 3);
      ctx.stroke();
    }
  }
}

export function drawBackground(ctx, run, width, height, time) {
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, '#070a15');
  gradient.addColorStop(0.45, COLORS.void);
  gradient.addColorStop(1, '#101527');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  drawStarLayer(ctx, width, height, run.camera, 0, 90, 1.1, 0.32);
  drawStarLayer(ctx, width, height, run.camera, 1, 76, 1.5, 0.42);
  drawStarLayer(ctx, width, height, run.camera, 2, 54, 1.9, 0.58);

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (const sector of sectors) {
    const sx = width / 2 + (sector.x - run.camera.x) * 0.55;
    const sy = height / 2 + (sector.y - run.camera.y) * 0.55;
    const radius = sector.radius * 0.62;
    if (sx < -radius || sx > width + radius || sy < -radius || sy > height + radius) continue;
    const neb = ctx.createRadialGradient(sx, sy, 0, sx, sy, radius);
    neb.addColorStop(0, alpha(sector.color, 0.095));
    neb.addColorStop(0.48, alpha(sector.color, 0.035));
    neb.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = neb;
    ctx.beginPath();
    ctx.ellipse(sx, sy, radius * 1.25, radius * 0.72, (sector.x + sector.y) * 0.001, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const vignette = ctx.createRadialGradient(width / 2, height / 2, height * 0.25, width / 2, height / 2, height * 0.92);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

export function drawCurrentLanes(ctx, time) {
  ctx.save();
  ctx.lineWidth = 1.2;
  for (let i = 0; i < sectors.length - 1; i += 1) {
    const a = sectors[i];
    const b = sectors[i + 1];
    const mx = (a.x + b.x) / 2 + Math.sin(time / 4000 + i) * 50;
    const my = (a.y + b.y) / 2 + Math.cos(time / 4700 + i) * 40;
    ctx.strokeStyle = alpha(COLORS.verdigris, 0.12);
    ctx.setLineDash([7, 12]);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(mx, my, b.x, b.y);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}
