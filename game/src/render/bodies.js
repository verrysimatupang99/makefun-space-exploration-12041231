import { COLORS, FONT } from '../config.js';
import { sectors, sites } from '../data/catalog.js';
import { isSiteVisible } from '../world.js';
import { alpha, clamp, seededNoise } from '../utils.js';

function radialBody(ctx, radius, color, accent) {
  const gradient = ctx.createRadialGradient(-radius * 0.35, -radius * 0.4, radius * 0.1, 0, 0, radius);
  gradient.addColorStop(0, '#f4e8ce');
  gradient.addColorStop(0.18, color);
  gradient.addColorStop(0.78, accent);
  gradient.addColorStop(1, '#070a15');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawRing(ctx, radius, width, color, tilt = -0.35) {
  ctx.save();
  ctx.rotate(tilt);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 1.55, radius * 0.48, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawSpokes(ctx, radius, count, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * radius * 0.25, Math.sin(a) * radius * 0.25);
    ctx.lineTo(Math.cos(a) * radius * 1.05, Math.sin(a) * radius * 1.05);
    ctx.stroke();
  }
}

function drawLightning(ctx, radius, color, seed) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  for (let j = 0; j < 3; j += 1) {
    let x = (seededNoise(seed, j, 1) - 0.5) * radius * 1.2;
    let y = -radius * 0.8 + j * radius * 0.35;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let i = 0; i < 4; i += 1) {
      x += (seededNoise(seed, j, i + 2) - 0.5) * radius * 0.55;
      y += radius * 0.22;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function drawWhale(ctx, radius, color, accent) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 1.25, radius * 0.48, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(radius * 1.02, -radius * 0.1);
  ctx.lineTo(radius * 1.58, -radius * 0.55);
  ctx.lineTo(radius * 1.48, radius * 0.18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(-radius * 0.15, radius * 0.2);
  ctx.lineTo(-radius * 0.45, radius * 0.82);
  ctx.lineTo(radius * 0.18, radius * 0.36);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.ivory;
  ctx.beginPath();
  ctx.arc(-radius * 0.78, -radius * 0.13, radius * 0.055, 0, Math.PI * 2);
  ctx.fill();
}

export function drawSiteBody(ctx, site, time, identified) {
  const r = site.radius;
  const pulse = 1 + Math.sin(time / 900 + site.x) * 0.025;
  ctx.save();
  ctx.scale(pulse, pulse);
  if (!identified) {
    ctx.strokeStyle = alpha(COLORS.verdigris, 0.8);
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.rotate(time / 3200);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.8);
    ctx.lineTo(r * 0.7, 0);
    ctx.lineTo(0, r * 0.8);
    ctx.lineTo(-r * 0.7, 0);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = alpha(COLORS.ivory, 0.75);
    ctx.font = `700 ${Math.max(14, r * 0.55)}px ${FONT.body}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', 0, 1);
    ctx.restore();
    return;
  }

  switch (site.kind) {
    case 'port': {
      radialBody(ctx, r * 0.45, site.color, '#182035');
      drawRing(ctx, r * 0.7, 4, alpha(site.accent, 0.86), 0.15);
      drawSpokes(ctx, r * 0.64, site.id === 'karang-luma' ? 8 : 6, alpha(COLORS.ivory, 0.66));
      for (let i = 0; i < 7; i += 1) {
        const a = (i / 7) * Math.PI * 2 + time / 5000;
        ctx.fillStyle = COLORS.brassBright;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'garden': {
      radialBody(ctx, r * 0.82, site.color, '#183421');
      ctx.strokeStyle = alpha(site.accent, 0.72);
      ctx.lineWidth = 3;
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath();
        ctx.arc(0, 0, r * (0.28 + i * 0.12), -0.7 + i * 0.2, 1.8 + i * 0.13);
        ctx.stroke();
      }
      drawRing(ctx, r * 0.72, 2, alpha(COLORS.ivory, 0.28), -0.55);
      break;
    }
    case 'ocean': {
      radialBody(ctx, r * 0.86, site.color, '#102e47');
      ctx.strokeStyle = alpha(COLORS.ivory, 0.58);
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.arc((i - 1.5) * r * 0.16, (i - 1.5) * r * 0.1, r * (0.25 + i * 0.1), 0.2, Math.PI * 1.2);
        ctx.stroke();
      }
      break;
    }
    case 'ice': {
      radialBody(ctx, r * 0.78, site.color, '#21334c');
      ctx.fillStyle = alpha(COLORS.ivory, 0.22);
      ctx.beginPath();
      for (let i = 0; i < 7; i += 1) {
        const a = (i / 7) * Math.PI * 2;
        const rr = r * (i % 2 ? 0.9 : 0.55);
        const x = Math.cos(a) * rr;
        const y = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'relic': {
      ctx.fillStyle = site.color;
      for (let i = 0; i < 4; i += 1) {
        const w = r * (1.45 - i * 0.27);
        const h = r * 0.24;
        ctx.globalAlpha = 0.78 - i * 0.08;
        ctx.fillRect(-w / 2, r * 0.45 - i * h * 1.35, w, h);
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = alpha(site.accent, 0.8);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -r * 0.15, r * 0.55, Math.PI * 0.15, Math.PI * 1.5);
      ctx.stroke();
      drawRing(ctx, r * 0.7, 1.6, alpha(COLORS.ivory, 0.3), 0.4);
      break;
    }
    case 'wreck': {
      ctx.strokeStyle = alpha(site.accent, 0.72);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-r * 0.8, r * 0.2);
      ctx.lineTo(-r * 0.1, -r * 0.65);
      ctx.lineTo(r * 0.55, r * 0.1);
      ctx.stroke();
      ctx.fillStyle = alpha(site.color, 0.85);
      ctx.beginPath();
      ctx.moveTo(-r * 0.2, -r * 0.7);
      ctx.lineTo(r * 0.42, -r * 0.05);
      ctx.lineTo(-r * 0.42, r * 0.22);
      ctx.closePath();
      ctx.fill();
      for (let i = 0; i < 5; i += 1) {
        ctx.fillStyle = alpha(COLORS.ivory, 0.3 + i * 0.08);
        ctx.fillRect(-r + i * r * 0.42, r * (0.42 + seededNoise(i, 2, 3) * 0.2), 5, 2);
      }
      break;
    }
    case 'leviathan':
      drawWhale(ctx, r * 0.78, site.color, site.accent);
      drawRing(ctx, r * 0.72, 1.4, alpha(COLORS.water, 0.28), -0.2);
      break;
    case 'storm': {
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      gradient.addColorStop(0, alpha(COLORS.ivory, 0.72));
      gradient.addColorStop(0.25, alpha(site.color, 0.8));
      gradient.addColorStop(1, 'rgba(0,0,0,0.05)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = alpha(site.accent, 0.8);
      ctx.lineWidth = 4;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(0, 0, r * (0.32 + i * 0.2), time / 1500 + i, time / 1500 + i + Math.PI * 1.2);
        ctx.stroke();
      }
      drawLightning(ctx, r, alpha(COLORS.ivory, 0.82), site.x);
      break;
    }
    case 'volcanic': {
      radialBody(ctx, r * 0.84, '#3a2630', site.color);
      ctx.strokeStyle = alpha('#ffd37a', 0.82);
      ctx.lineWidth = 2.3;
      for (let i = 0; i < 6; i += 1) {
        const a = seededNoise(i, site.x, 3) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.1, Math.sin(a) * r * 0.1);
        ctx.lineTo(Math.cos(a + 0.3) * r * (0.35 + seededNoise(i, 1, 8) * 0.35), Math.sin(a + 0.3) * r * 0.58);
        ctx.stroke();
      }
      break;
    }
    case 'ark': {
      radialBody(ctx, r * 0.7, '#263928', site.color);
      ctx.strokeStyle = alpha(site.accent, 0.78);
      ctx.lineWidth = 3;
      for (let i = 0; i < 7; i += 1) {
        const a = -Math.PI * 0.8 + i * 0.28;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.2);
        ctx.quadraticCurveTo(Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.2, Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.75);
        ctx.stroke();
      }
      break;
    }
    case 'anomaly':
    default: {
      radialBody(ctx, r * 0.64, site.color, '#171225');
      ctx.strokeStyle = alpha(site.accent, 0.82);
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.ellipse(0, 0, r * (0.78 + i * 0.13), r * (0.3 + i * 0.06), time / 5000 + i * 0.4, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = alpha(COLORS.voidDeep, 0.92);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.34, r * 0.2, -0.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }
  ctx.restore();
}

export function drawSectorTerritories(ctx) {
  ctx.save();
  for (const sector of sectors) {
    ctx.strokeStyle = alpha(sector.color, 0.055);
    ctx.lineWidth = 2;
    ctx.setLineDash([18, 18]);
    ctx.beginPath();
    ctx.arc(sector.x, sector.y, sector.radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

export function drawSites(ctx, run, width, height, time) {
  drawSectorTerritories(ctx);
  for (const site of sites) {
    if (!isSiteVisible(run, site)) continue;
    const sx = width / 2 + (site.x - run.camera.x);
    const sy = height / 2 + (site.y - run.camera.y);
    const margin = site.radius + 120;
    if (sx < -margin || sx > width + margin || sy < -margin || sy > height + margin) continue;

    const identified = Boolean(run.knownSites[site.id]);
    const charted = Boolean(run.discovered[site.id]);
    ctx.save();
    ctx.translate(site.x, site.y);

    if (site.danger > 0.24) {
      const danger = ctx.createRadialGradient(0, 0, site.radius * 0.4, 0, 0, site.radius * 2.4);
      danger.addColorStop(0, alpha(site.accent, 0.08));
      danger.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = danger;
      ctx.beginPath();
      ctx.arc(0, 0, site.radius * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    drawSiteBody(ctx, site, time, identified);

    const progress = run.scanProgress[site.id] || 0;
    if (!charted && progress > 0.01) {
      ctx.strokeStyle = alpha(COLORS.brassBright, 0.94);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, site.radius + 15, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
      ctx.stroke();
    }
    if (charted) {
      ctx.strokeStyle = alpha(COLORS.good, 0.62);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, site.radius + 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = COLORS.good;
      ctx.beginPath();
      ctx.arc(site.radius * 0.72, -site.radius * 0.72, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.font = `${charted ? 700 : 600} 13px ${FONT.body}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const label = identified ? site.name : 'uncharted contact';
    const labelWidth = ctx.measureText(label).width + 12;
    ctx.fillStyle = 'rgba(5,8,16,0.68)';
    ctx.fillRect(-labelWidth / 2, site.radius + 14, labelWidth, 20);
    ctx.fillStyle = charted ? COLORS.ivory : identified ? alpha(COLORS.ivory, 0.82) : alpha(COLORS.verdigris, 0.78);
    ctx.fillText(label, 0, site.radius + 17);
    ctx.restore();
  }
}
