import { COLORS, CONTENT_LINE, FONT, WORLD } from '../config.js';
import { sorties, sites } from '../data/catalog.js';
import { shipCapabilities } from '../economy.js';
import { objectiveProgress, sortieState } from '../progression.js';
import { formatDay, formatNumber, alpha, clamp, percent } from '../utils.js';
import { drawBar, drawButton, drawCapsuleText, drawPanel, drawWrapped, roundedRect } from './canvas-tools.js';
import { getSite, nearestSite, sectorAt } from '../world.js';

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

function resourceBlock(ctx, x, label, value, max, color, width = 108) {
  ctx.fillStyle = alpha(color, 0.14);
  roundedRect(ctx, x, 10, width, 44, 9);
  ctx.fill();
  ctx.strokeStyle = alpha(color, 0.4);
  ctx.stroke();
  ctx.fillStyle = alpha(COLORS.ivory, 0.62);
  ctx.font = `700 9px ${FONT.body}`;
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 9, 22);
  ctx.fillStyle = COLORS.ivory;
  ctx.font = `800 15px ${FONT.body}`;
  ctx.fillText(`${formatNumber(value)}${max ? `/${formatNumber(max)}` : ''}`, x + 9, 40);
  if (max) drawBar(ctx, x + 62, 31, width - 70, 7, percent(value, max), color);
}

function drawTopBar(ctx, hitboxes, run, width) {
  const caps = shipCapabilities(run);
  ctx.save();
  const gradient = ctx.createLinearGradient(0, 0, 0, 64);
  gradient.addColorStop(0, 'rgba(7,10,21,0.96)');
  gradient.addColorStop(1, 'rgba(13,20,35,0.78)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, 62);
  ctx.strokeStyle = alpha(COLORS.brass, 0.35);
  ctx.beginPath();
  ctx.moveTo(0, 62);
  ctx.lineTo(width, 62);
  ctx.stroke();

  ctx.fillStyle = COLORS.ivory;
  ctx.font = `800 17px ${FONT.display}`;
  ctx.textAlign = 'left';
  ctx.fillText('SAUJANA', 16, 23);
  ctx.fillStyle = COLORS.verdigris;
  ctx.font = `600 9px ${FONT.body}`;
  ctx.fillText('CARTOGRAPHER OF THE NUSA KALA', 16, 39);
  ctx.fillStyle = COLORS.brassBright;
  ctx.font = `700 11px ${FONT.mono}`;
  ctx.fillText(`${formatDay(run.day)} / ${WORLD.deadlineDay}`, 16, 53);

  let x = 230;
  resourceBlock(ctx, x, 'FUEL', run.resources.fuel, caps.fuelCap, COLORS.ember); x += 114;
  resourceBlock(ctx, x, 'HULL', run.resources.hull, caps.hullCap, COLORS.hibiscus); x += 114;
  resourceBlock(ctx, x, 'STORES', run.resources.stores, caps.storesCap, COLORS.good); x += 114;
  resourceBlock(ctx, x, 'BRASS', run.resources.brass, 0, COLORS.brass, 92); x += 98;
  resourceBlock(ctx, x, 'DATA', run.resources.data, 0, COLORS.mangosteen, 92);

  drawButton(ctx, hitboxes, width - 292, 14, 82, 34, 'CHART', { type: 'open-overlay', overlay: 'chart' }, { hot: run.overlay === 'chart' });
  drawButton(ctx, hitboxes, width - 202, 14, 82, 34, 'SORTIES', { type: 'open-overlay', overlay: 'contracts' }, { hot: run.overlay === 'contracts' });
  drawButton(ctx, hitboxes, width - 112, 14, 96, 34, 'JOURNAL', { type: 'open-overlay', overlay: 'journal' }, { hot: run.overlay === 'journal' });
  ctx.restore();
}

function drawSortiePanel(ctx, run) {
  const x = 14;
  const y = 76;
  const w = 278;
  const h = 174;
  drawPanel(ctx, x, y, w, h, { fill: 'rgba(13,20,35,0.76)', shadow: 8 });
  ctx.fillStyle = COLORS.brassBright;
  ctx.font = `800 10px ${FONT.body}`;
  ctx.textAlign = 'left';
  ctx.fillText('ACTIVE SORTIES', x + 16, y + 21);
  ctx.fillStyle = alpha(COLORS.ivory, 0.42);
  ctx.font = `600 9px ${FONT.body}`;
  ctx.fillText(`${run.completedSorties.length}/9 complete · ${run.stats.scans}/27 wonders`, x + 160, y + 21);

  if (!run.acceptedSorties.length) {
    ctx.fillStyle = COLORS.dim;
    ctx.font = `600 12px ${FONT.body}`;
    ctx.fillText('Open SORTIES to accept a contract.', x + 16, y + 48);
    return;
  }

  let yy = y + 42;
  for (const id of run.acceptedSorties.slice(0, 2)) {
    const sortie = sorties.find((entry) => entry.id === id);
    if (!sortie) continue;
    const state = sortieState(run, sortie);
    ctx.fillStyle = COLORS.ivory;
    ctx.font = `800 12px ${FONT.body}`;
    ctx.fillText(sortie.name, x + 16, yy);
    yy += 17;
    for (const objective of state.objectives) {
      const p = objective.progress;
      ctx.fillStyle = p.done ? COLORS.good : alpha(COLORS.ivory, 0.68);
      ctx.font = `600 10px ${FONT.body}`;
      ctx.fillText(`${p.done ? '◆' : '◇'} ${objective.label}`, x + 20, yy);
      ctx.fillStyle = p.done ? COLORS.good : COLORS.brassBright;
      ctx.textAlign = 'right';
      ctx.fillText(`${p.value}/${p.target}`, x + w - 14, yy);
      ctx.textAlign = 'left';
      yy += 14;
    }
    yy += 7;
  }
  const caps = shipCapabilities(run);
  ctx.fillStyle = alpha(COLORS.brassBright, 0.72);
  ctx.font = `700 9px ${FONT.body}`;
  ctx.fillText(`SHIPWRIGHT ${run.upgrades.length}/12 · scan ${Math.round(caps.scanRange)} · caps ${Math.round(caps.fuelCap)}F/${Math.round(caps.hullCap)}H`, x + 16, y + h - 13);
}

function drawLogPanel(ctx, run, width) {
  const w = 322;
  const h = 224;
  const x = width - w - 14;
  const y = 76;
  drawPanel(ctx, x, y, w, h, { fill: 'rgba(13,20,35,0.78)', shadow: 8 });
  ctx.fillStyle = COLORS.brassBright;
  ctx.font = `800 10px ${FONT.body}`;
  ctx.textAlign = 'left';
  ctx.fillText('EXPEDITION LOG · WHAT WAS FOUND', x + 16, y + 21);
  ctx.fillStyle = alpha(COLORS.ivory, 0.42);
  ctx.font = `600 9px ${FONT.body}`;
  ctx.textAlign = 'right';
  ctx.fillText(`${run.stats.logEntries} entries`, x + w - 16, y + 21);
  ctx.textAlign = 'left';

  let yy = y + 42;
  const entries = run.log.slice(0, 4);
  for (const entry of entries) {
    const color = toneColor[entry.tone] || COLORS.ivory;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x + 18, yy - 3, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = alpha(COLORS.ivory, 0.52);
    ctx.font = `700 8px ${FONT.mono}`;
    ctx.fillText(formatDay(entry.day), x + 28, yy);
    ctx.fillStyle = color;
    ctx.font = `600 10px ${FONT.body}`;
    const used = drawWrapped(ctx, entry.text, x + 78, yy, w - 94, 11, 3);
    yy += Math.max(27, used * 11 + 10);
  }
}

function drawScannerPanel(ctx, run, height) {
  const x = 14;
  const y = height - 132;
  const w = 270;
  const h = 96;
  drawPanel(ctx, x, y, w, h, { fill: 'rgba(13,20,35,0.78)', shadow: 8 });
  const scan = run.scanning;
  const target = scan.targetId ? getSite(scan.targetId) : null;
  ctx.fillStyle = COLORS.verdigris;
  ctx.font = `800 10px ${FONT.body}`;
  ctx.fillText('GAMELAN SCAN RESONATOR', x + 16, y + 20);
  ctx.fillStyle = COLORS.ivory;
  ctx.font = `700 12px ${FONT.body}`;
  ctx.fillText(target ? target.name : 'No contact in range', x + 16, y + 39);
  ctx.fillStyle = alpha(COLORS.ivory, 0.56);
  ctx.font = `600 9px ${FONT.body}`;
  ctx.fillText(`range ${Math.round(scan.range || 0)} · hold SPACE or right mouse`, x + 16, y + 54);
  const amount = target ? (run.scanProgress[target.id] || scan.amount || 0) : 0;
  drawBar(ctx, x + 16, y + 66, w - 32, 12, amount, target ? target.accent : COLORS.verdigris, { label: target ? `${Math.round(amount * 100)}%` : 'idle' });
}

function drawMiniMap(ctx, run, width, height) {
  const w = 214;
  const h = 122;
  const x = width - w - 14;
  const y = height - h - 18;
  drawPanel(ctx, x, y, w, h, { fill: 'rgba(7,10,21,0.82)', shadow: 8, radius: 10 });
  const pad = 13;
  const sx = (w - pad * 2) / WORLD.width;
  const sy = (h - pad * 2) / WORLD.height;
  const s = Math.min(sx, sy);
  ctx.save();
  ctx.translate(x + pad, y + pad);
  ctx.strokeStyle = alpha(COLORS.verdigris, 0.23);
  ctx.strokeRect(0, 0, WORLD.width * s, WORLD.height * s);
  for (const site of sites) {
    const known = run.knownSites[site.id];
    const charted = run.discovered[site.id];
    if (site.hidden && !run.revealedSites[site.id]) continue;
    ctx.fillStyle = charted ? COLORS.good : known ? COLORS.brass : alpha(COLORS.verdigris, 0.55);
    ctx.beginPath();
    ctx.arc(site.x * s, site.y * s, charted ? 2.5 : 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = COLORS.hibiscus;
  ctx.beginPath();
  ctx.arc(run.ship.x * s, run.ship.y * s, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = alpha(COLORS.ivory, 0.65);
  ctx.beginPath();
  ctx.arc(run.ship.x * s, run.ship.y * s, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = alpha(COLORS.ivory, 0.54);
  ctx.font = `700 8px ${FONT.body}`;
  const sector = sectorAt(run.ship.x, run.ship.y);
  ctx.fillText(sector.name.toUpperCase(), x + 12, y + h - 8);
}

function drawNotifications(ctx, run, width) {
  let y = 72;
  for (const note of run.notifications.slice(-3)) {
    const color = toneColor[note.tone] || COLORS.brassBright;
    const alphaOut = clamp(Math.min(note.age * 4, (note.ttl - note.age) * 1.4), 0, 1);
    ctx.save();
    ctx.globalAlpha = alphaOut;
    ctx.font = `800 13px ${FONT.body}`;
    const tw = ctx.measureText(note.text).width + 34;
    drawPanel(ctx, width / 2 - tw / 2, y, tw, 32, { fill: 'rgba(13,20,35,0.88)', shadow: 8, radius: 16, stroke: alpha(color, 0.6) });
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(note.text, width / 2, y + 17);
    ctx.restore();
    y += 38;
  }
}

function drawControlsAndPrompt(ctx, hitboxes, run, width, height) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `700 11px ${FONT.body}`;
  const hint = 'WASD / arrows thrust · click space to plot course · hold SPACE / right mouse scan · E inspect · TAB chart · C sorties · J journal · U outfitting';
  const hw = ctx.measureText(hint).width + 34;
  roundedRect(ctx, width / 2 - hw / 2, height - 34, hw, 23, 11);
  ctx.fillStyle = 'rgba(7,10,21,0.72)';
  ctx.fill();
  ctx.strokeStyle = alpha(COLORS.ivory, 0.16);
  ctx.stroke();
  ctx.fillStyle = alpha(COLORS.ivory, 0.72);
  ctx.fillText(hint, width / 2, height - 18);

  const near = nearestSite(run, run.ship.x, run.ship.y, { onlyVisible: true });
  if (near && near.distance < 92 && !run.overlay) {
    const label = `E · inspect ${near.site.name}${near.site.port ? ' / dock' : ''}`;
    ctx.font = `800 13px ${FONT.body}`;
    const tw = ctx.measureText(label).width + 38;
    const x = width / 2 - tw / 2;
    const y = height - 78;
    drawPanel(ctx, x, y, tw, 34, { fill: 'rgba(22,31,45,0.9)', radius: 17, stroke: alpha(COLORS.verdigris, 0.7), shadow: 10 });
    ctx.fillStyle = COLORS.ivory;
    ctx.fillText(label, width / 2, y + 22);
    hitboxes.push({ x, y, w: tw, h: 34, action: { type: 'open-site', site: near.site.id }, label });
  }
  ctx.restore();
}

export function drawHud(ctx, hitboxes, run, width, height) {
  drawTopBar(ctx, hitboxes, run, width);
  drawSortiePanel(ctx, run);
  drawLogPanel(ctx, run, width);
  drawScannerPanel(ctx, run, height);
  drawMiniMap(ctx, run, width, height);
  drawNotifications(ctx, run, width);
  drawControlsAndPrompt(ctx, hitboxes, run, width, height);

  ctx.save();
  ctx.fillStyle = alpha(COLORS.ivory, 0.38);
  ctx.font = `600 8px ${FONT.body}`;
  ctx.textAlign = 'center';
  ctx.fillText('27 wonders · 9 sorties/18 stages · 12 upgrades · 36 feats', width / 2 + 195, 59);
  ctx.restore();
}
