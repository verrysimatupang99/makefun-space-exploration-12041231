import { COLORS, CONTENT_LINE, FONT, WORLD } from '../config.js';
import { sectors, sites } from '../data/catalog.js';
import { formatNumber, alpha, distanceXY } from '../utils.js';
import { drawButton, drawCapsuleText, drawOrnamentRule, drawPanel, roundedRect } from './canvas-tools.js';
import { sectorAt } from '../world.js';

function chartTransform(x, y, w, h) {
  const scale = Math.min(w / WORLD.width, h / WORLD.height);
  return {
    scale,
    ox: x + (w - WORLD.width * scale) / 2,
    oy: y + (h - WORLD.height * scale) / 2,
    point(point) {
      return { x: this.ox + point.x * this.scale, y: this.oy + point.y * this.scale };
    },
  };
}

export function drawChartPanel(ctx, hitboxes, run, width, height, time) {
  const x = 36;
  const y = 76;
  const w = width - 72;
  const h = height - 104;
  drawPanel(ctx, x, y, w, h, { fill: 'rgba(9,14,26,0.94)', radius: 18, shadow: 24 });

  ctx.fillStyle = COLORS.ivory;
  ctx.font = `800 26px ${FONT.display}`;
  ctx.textAlign = 'left';
  ctx.fillText('The Nusa Kala Chart', x + 28, y + 40);
  ctx.fillStyle = COLORS.verdigris;
  ctx.font = `700 11px ${FONT.body}`;
  ctx.fillText(CONTENT_LINE, x + 30, y + 61);
  drawButton(ctx, hitboxes, x + w - 98, y + 18, 72, 32, 'CLOSE', { type: 'close-overlay' });
  drawOrnamentRule(ctx, x + 28, y + 72, w - 56);

  const mapX = x + 28;
  const mapY = y + 88;
  const mapW = Math.min(790, w - 430);
  const mapH = h - 124;
  const sideX = mapX + mapW + 22;
  const sideW = x + w - sideX - 24;

  roundedRect(ctx, mapX, mapY, mapW, mapH, 12);
  ctx.fillStyle = 'rgba(5,8,16,0.72)';
  ctx.fill();
  ctx.strokeStyle = alpha(COLORS.verdigris, 0.28);
  ctx.stroke();
  const tx = chartTransform(mapX + 12, mapY + 12, mapW - 24, mapH - 24);

  ctx.save();
  ctx.beginPath();
  ctx.rect(mapX + 4, mapY + 4, mapW - 8, mapH - 8);
  ctx.clip();
  for (const sector of sectors) {
    const p = tx.point(sector);
    const rr = sector.radius * tx.scale;
    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rr);
    grad.addColorStop(0, alpha(sector.color, 0.13));
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, rr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = alpha(sector.color, 0.32);
    ctx.setLineDash([7, 9]);
    ctx.beginPath();
    ctx.arc(p.x, p.y, rr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = alpha(sector.color, 0.82);
    ctx.font = `800 9px ${FONT.body}`;
    ctx.textAlign = 'center';
    ctx.fillText(sector.name.toUpperCase(), p.x, p.y - rr * 0.76);
  }

  ctx.strokeStyle = alpha(COLORS.brass, 0.2);
  ctx.lineWidth = 1.4;
  ctx.setLineDash([5, 8]);
  for (let i = 0; i < sectors.length - 1; i += 1) {
    const a = tx.point(sectors[i]);
    const b = tx.point(sectors[i + 1]);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - 34, b.x, b.y);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  const placedLabels = [];

  for (const site of sites) {
    if (site.hidden && !run.revealedSites[site.id]) continue;
    const p = tx.point(site);
    const charted = Boolean(run.discovered[site.id]);
    const identified = Boolean(run.knownSites[site.id]);
    const radius = charted ? 5 : identified ? 4 : 3.2;
    ctx.fillStyle = charted ? site.accent : identified ? site.color : alpha(COLORS.verdigris, 0.7);
    ctx.strokeStyle = charted ? COLORS.ivory : alpha(COLORS.ivory, 0.34);
    ctx.lineWidth = charted ? 1.6 : 1;
    ctx.beginPath();
    if (!identified) {
      ctx.moveTo(p.x, p.y - radius - 1);
      ctx.lineTo(p.x + radius + 1, p.y);
      ctx.lineTo(p.x, p.y + radius + 1);
      ctx.lineTo(p.x - radius - 1, p.y);
      ctx.closePath();
    } else if (site.kind === 'port') {
      ctx.rect(p.x - radius, p.y - radius, radius * 2, radius * 2);
    } else if (site.kind === 'storm') {
      ctx.moveTo(p.x, p.y - radius - 1);
      ctx.lineTo(p.x + radius + 1, p.y + radius * 0.75);
      ctx.lineTo(p.x - radius - 1, p.y + radius * 0.75);
      ctx.closePath();
    } else if (site.kind === 'relic') {
      ctx.moveTo(p.x - radius, p.y + radius);
      ctx.lineTo(p.x - radius * 0.55, p.y - radius * 0.2);
      ctx.lineTo(p.x, p.y - radius);
      ctx.lineTo(p.x + radius * 0.55, p.y - radius * 0.2);
      ctx.lineTo(p.x + radius, p.y + radius);
      ctx.closePath();
    } else if (site.kind === 'garden') {
      ctx.moveTo(p.x, p.y - radius - 1);
      ctx.quadraticCurveTo(p.x + radius + 2, p.y, p.x, p.y + radius + 1);
      ctx.quadraticCurveTo(p.x - radius - 2, p.y, p.x, p.y - radius - 1);
    } else if (site.kind === 'ocean' || site.kind === 'leviathan') {
      ctx.ellipse(p.x, p.y, radius * 1.35, radius * 0.82, -0.25, 0, Math.PI * 2);
    } else if (site.kind === 'wreck') {
      ctx.moveTo(p.x - radius - 1, p.y - radius * 0.6);
      ctx.lineTo(p.x + radius + 1, p.y);
      ctx.lineTo(p.x - radius - 1, p.y + radius * 0.6);
      ctx.closePath();
    } else if (site.kind === 'ice' || site.kind === 'volcanic' || site.kind === 'ark') {
      for (let corner = 0; corner < 6; corner += 1) {
        const a = (corner / 6) * Math.PI * 2 - Math.PI / 2;
        const px = p.x + Math.cos(a) * (radius + 1);
        const py = p.y + Math.sin(a) * (radius + 1);
        if (corner === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
    } else {
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();
    if (identified && site.kind === 'anomaly') {
      ctx.strokeStyle = alpha(COLORS.ivory, 0.62);
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius + 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (charted || site.port) {
      const label = site.name.replace(' Anchorage', '').replace(' Haven', '');
      ctx.font = `700 8px ${FONT.body}`;
      const lw = ctx.measureText(label).width;
      const box = { x: p.x - lw / 2 - 2, y: p.y + 8, w: lw + 4, h: 12 };
      const crowded = placedLabels.some((other) => box.x < other.x + other.w && box.x + box.w > other.x && box.y < other.y + other.h && box.y + box.h > other.y);
      if (!crowded) {
        placedLabels.push(box);
        ctx.fillStyle = charted ? alpha(COLORS.ivory, 0.88) : alpha(COLORS.brassBright, 0.78);
        ctx.textAlign = 'center';
        ctx.fillText(label, p.x, p.y + 14);
      }
    }
    hitboxes.push({ x: p.x - 9, y: p.y - 9, w: 18, h: 18, action: { type: 'chart-target', site: site.id }, label: site.name });
  }

  const ship = tx.point(run.ship);
  ctx.fillStyle = COLORS.hibiscus;
  ctx.beginPath();
  ctx.arc(ship.x, ship.y, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.ivory;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(ship.x, ship.y, 8 + Math.sin(time / 230) * 1.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  drawPanel(ctx, sideX, mapY, sideW, mapH, { fill: 'rgba(16,24,39,0.72)', radius: 12, shadow: 6 });
  const sector = sectorAt(run.ship.x, run.ship.y);
  ctx.fillStyle = COLORS.brassBright;
  ctx.font = `800 11px ${FONT.body}`;
  ctx.textAlign = 'left';
  ctx.fillText('EXPEDITION POSITION', sideX + 18, mapY + 25);
  ctx.fillStyle = COLORS.ivory;
  ctx.font = `800 20px ${FONT.display}`;
  ctx.fillText(sector.name, sideX + 18, mapY + 53);
  ctx.fillStyle = alpha(COLORS.ivory, 0.66);
  ctx.font = `600 11px ${FONT.body}`;
  ctx.fillText(sector.epithet, sideX + 18, mapY + 72);
  ctx.fillStyle = alpha(COLORS.ivory, 0.72);
  ctx.font = `500 11px ${FONT.body}`;
  const words = sector.description.split(' ');
  let line = '';
  let yy = mapY + 94;
  for (const word of words) {
    if (ctx.measureText(line + word).width > sideW - 36) {
      ctx.fillText(line, sideX + 18, yy);
      yy += 15;
      line = '';
    }
    line += `${word} `;
  }
  ctx.fillText(line, sideX + 18, yy);

  yy += 32;
  ctx.fillStyle = COLORS.brassBright;
  ctx.font = `800 11px ${FONT.body}`;
  ctx.fillText('CHART LEDGER', sideX + 18, yy);
  yy += 20;
  const rows = [
    ['Wonders charted', `${run.stats.scans}/27`, COLORS.good],
    ['Hidden wonders revealed', `${run.stats.deepReveals}/${sites.filter((site) => site.hidden).length}`, COLORS.mangosteen],
    ['Sectors entered', `${Object.keys(run.stats.sectorsVisited).length}/7`, COLORS.verdigris],
    ['Sorties complete', `${run.completedSorties.length}/9`, COLORS.brassBright],
    ['Feats earned', `${run.feats.length}/36`, COLORS.hibiscus],
  ];
  for (const [label, value, color] of rows) {
    ctx.fillStyle = alpha(COLORS.ivory, 0.64);
    ctx.font = `600 11px ${FONT.body}`;
    ctx.fillText(label, sideX + 18, yy);
    ctx.fillStyle = color;
    ctx.font = `800 12px ${FONT.mono}`;
    ctx.textAlign = 'right';
    ctx.fillText(value, sideX + sideW - 18, yy);
    ctx.textAlign = 'left';
    yy += 22;
  }

  yy += 8;
  drawCapsuleText(ctx, sideX + 18, yy, `CAMPAIGN: ${Math.min(run.stats.scans, WORLD.campaignTarget)}/${WORLD.campaignTarget} WONDERS THEN RETURN HOME`, run.stats.scans >= WORLD.campaignTarget ? COLORS.good : COLORS.brass, { size: 9, height: 22 });
  yy += 34;
  ctx.fillStyle = alpha(COLORS.ivory, 0.62);
  ctx.font = `600 10px ${FONT.body}`;
  ctx.fillText('Click a marker to ink it as the autohelm destination.', sideX + 18, yy);
  yy += 20;
  ctx.fillStyle = alpha(COLORS.ivory, 0.48);
  ctx.fillText('◆ scanned   ● identified   ◆? uncharted contact', sideX + 18, yy);

  yy += 34;
  ctx.fillStyle = COLORS.brassBright;
  ctx.font = `800 10px ${FONT.body}`;
  ctx.fillText('SECTOR WEATHER', sideX + 18, yy);
  yy += 18;
  for (const s of sectors) {
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(sideX + 23, yy - 4, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = alpha(COLORS.ivory, 0.62);
    ctx.font = `600 9px ${FONT.body}`;
    ctx.fillText(`${s.name}: ${s.weather}`, sideX + 34, yy);
    yy += 15;
  }

  yy += 10;
  ctx.fillStyle = COLORS.hibiscus;
  ctx.font = `800 10px ${FONT.body}`;
  ctx.fillText('NEAREST UNRESOLVED CONTACTS', sideX + 18, yy);
  yy += 18;
  const unresolved = sites
    .filter((site) => !run.discovered[site.id] && (!site.hidden || run.revealedSites[site.id]))
    .map((site) => ({ site, distance: distanceXY(run.ship.x, run.ship.y, site.x, site.y) - site.radius }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 4);
  for (const contact of unresolved) {
    const named = run.knownSites[contact.site.id];
    ctx.fillStyle = contact.site.accent;
    ctx.beginPath();
    ctx.arc(sideX + 23, yy - 4, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = alpha(COLORS.ivory, 0.68);
    ctx.font = `600 9px ${FONT.body}`;
    ctx.fillText(named ? contact.site.name : `unresolved ${contact.site.kind} contact`, sideX + 34, yy);
    ctx.fillStyle = COLORS.brassBright;
    ctx.font = `700 9px ${FONT.mono}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.max(0, Math.round(contact.distance))}ls`, sideX + sideW - 18, yy);
    ctx.textAlign = 'left';
    yy += 15;
  }
}
