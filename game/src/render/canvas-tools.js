import { COLORS, FONT } from '../config.js';
import { alpha, clamp, wrapText } from '../utils.js';

export function roundedRect(ctx, x, y, w, h, r = 12) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function drawPanel(ctx, x, y, w, h, options = {}) {
  const r = options.radius ?? 14;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.42)';
  ctx.shadowBlur = options.shadow ?? 18;
  ctx.shadowOffsetY = 5;
  roundedRect(ctx, x, y, w, h, r);
  ctx.fillStyle = options.fill || COLORS.panel;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = options.stroke || alpha(COLORS.brass, 0.52);
  ctx.lineWidth = options.lineWidth || 1.4;
  ctx.stroke();

  const corner = Math.min(22, w * 0.08, h * 0.2);
  ctx.strokeStyle = alpha(COLORS.brassBright, 0.72);
  ctx.lineWidth = 2;
  for (const [cx, cy, sx, sy] of [
    [x + 7, y + 7, 1, 1],
    [x + w - 7, y + 7, -1, 1],
    [x + 7, y + h - 7, 1, -1],
    [x + w - 7, y + h - 7, -1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + sy * corner);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + sx * corner, cy);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawButton(ctx, hitboxes, x, y, w, h, label, action, options = {}) {
  const disabled = Boolean(options.disabled);
  const hot = options.hot || false;
  ctx.save();
  roundedRect(ctx, x, y, w, h, options.radius ?? 8);
  ctx.fillStyle = disabled
    ? 'rgba(88, 86, 82, 0.28)'
    : hot
      ? alpha(COLORS.verdigris, 0.38)
      : alpha(COLORS.brass, 0.22);
  ctx.fill();
  ctx.strokeStyle = disabled ? 'rgba(180,170,150,0.2)' : alpha(hot ? COLORS.verdigris : COLORS.brass, 0.82);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = disabled ? 'rgba(230,220,200,0.42)' : COLORS.ivory;
  ctx.font = `${options.weight || 700} ${options.size || 12}px ${FONT.body}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
  ctx.restore();
  if (!disabled && action) hitboxes.push({ x, y, w, h, action, label });
}

export function drawBar(ctx, x, y, w, h, fraction, fill, options = {}) {
  ctx.save();
  roundedRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(244,232,206,0.18)';
  ctx.stroke();
  const fw = Math.max(h, w * clamp(fraction, 0, 1));
  if (fraction > 0.01) {
    roundedRect(ctx, x + 1, y + 1, fw - 2, h - 2, (h - 2) / 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (options.label) {
    ctx.fillStyle = COLORS.ivory;
    ctx.font = `700 ${Math.max(9, h - 2)}px ${FONT.body}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(options.label, x + w / 2, y + h / 2 + 0.5);
  }
  ctx.restore();
}

export function drawWrapped(ctx, text, x, y, maxWidth, lineHeight, maxLines = 99) {
  const lines = wrapText(ctx, text, maxWidth).slice(0, maxLines);
  lines.forEach((line, index) => ctx.fillText(line, x, y + index * lineHeight));
  return lines.length;
}

export function drawCapsuleText(ctx, x, y, text, color = COLORS.brass, options = {}) {
  ctx.save();
  ctx.font = `${options.weight || 700} ${options.size || 10}px ${FONT.body}`;
  const width = ctx.measureText(text).width + 18;
  roundedRect(ctx, x, y, width, options.height || 20, 10);
  ctx.fillStyle = alpha(color, 0.18);
  ctx.fill();
  ctx.strokeStyle = alpha(color, 0.55);
  ctx.stroke();
  ctx.fillStyle = options.textColor || COLORS.ivory;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + width / 2, y + (options.height || 20) / 2 + 0.5);
  ctx.restore();
  return width;
}

export function drawOrnamentRule(ctx, x, y, w, color = COLORS.brass) {
  ctx.save();
  ctx.strokeStyle = alpha(color, 0.55);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w / 2 - 18, y);
  ctx.moveTo(x + w / 2 + 18, y);
  ctx.lineTo(x + w, y);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y - 5);
  ctx.lineTo(x + w / 2 + 6, y);
  ctx.lineTo(x + w / 2, y + 5);
  ctx.lineTo(x + w / 2 - 6, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function hitTest(hitboxes, x, y) {
  for (let i = hitboxes.length - 1; i >= 0; i -= 1) {
    const box = hitboxes[i];
    if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) return box;
  }
  return null;
}
