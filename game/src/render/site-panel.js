import { COLORS, FONT } from '../config.js';
import { refuelQuote, repairQuote, restockQuote } from '../economy.js';
import { getSector, getSite } from '../world.js';
import { alpha, formatNumber } from '../utils.js';
import { drawBar, drawButton, drawCapsuleText, drawOrnamentRule, drawPanel, drawWrapped, roundedRect } from './canvas-tools.js';
import { drawSiteBody } from './bodies.js';

function rewardChips(ctx, rewards, x, y) {
  let xx = x;
  const labels = [];
  if (rewards?.data) labels.push([`+${rewards.data} DATA`, COLORS.mangosteen]);
  if (rewards?.brass) labels.push([`+${rewards.brass} BRASS`, COLORS.brass]);
  if (rewards?.fuel) labels.push([`+${rewards.fuel} FUEL`, COLORS.ember]);
  if (rewards?.stores) labels.push([`+${rewards.stores} STORES`, COLORS.good]);
  if (rewards?.hull) labels.push([`${rewards.hull > 0 ? '+' : ''}${rewards.hull} HULL`, rewards.hull >= 0 ? COLORS.verdigris : COLORS.danger]);
  if (rewards?.reveal) labels.push([`REVEALS ${rewards.reveal.length}`, COLORS.hibiscus]);
  if (!labels.length) labels.push(['LOCAL KNOWLEDGE', COLORS.verdigris]);
  for (const [label, color] of labels) {
    xx += drawCapsuleText(ctx, xx, y, label, color, { size: 9, height: 21 }) + 7;
  }
}

export function drawSitePanel(ctx, hitboxes, run, width, height, time) {
  const site = getSite(run.interaction);
  if (!site) return;
  const sector = getSector(site.sector);
  const x = Math.max(54, width / 2 - 500);
  const y = Math.max(78, height / 2 - 310);
  const w = Math.min(1000, width - 108);
  const h = Math.min(610, height - 108);
  drawPanel(ctx, x, y, w, h, { fill: 'rgba(10,15,27,0.96)', radius: 20, shadow: 28 });

  const charted = Boolean(run.discovered[site.id]);
  const sampleTaken = run.discovered[site.id]?.sample;
  const scanAmount = charted ? 1 : (run.scanProgress[site.id] || 0);

  ctx.fillStyle = COLORS.ivory;
  ctx.font = `800 28px ${FONT.display}`;
  ctx.textAlign = 'left';
  ctx.fillText(site.name, x + 30, y + 43);
  ctx.fillStyle = site.accent;
  ctx.font = `800 10px ${FONT.body}`;
  ctx.fillText(`${site.kind.toUpperCase()} · ${sector.name.toUpperCase()} · DANGER ${Math.round(site.danger * 100)}%`, x + 32, y + 64);
  drawButton(ctx, hitboxes, x + w - 98, y + 18, 72, 32, 'CLOSE', { type: 'close-overlay' });
  drawOrnamentRule(ctx, x + 28, y + 76, w - 56);

  const visualX = x + 28;
  const visualY = y + 94;
  const visualW = 318;
  const visualH = h - 128;
  roundedRect(ctx, visualX, visualY, visualW, visualH, 14);
  const bg = ctx.createRadialGradient(visualX + visualW / 2, visualY + visualH / 2, 10, visualX + visualW / 2, visualY + visualH / 2, visualW * 0.7);
  bg.addColorStop(0, alpha(site.color, 0.2));
  bg.addColorStop(0.65, 'rgba(6,9,18,0.72)');
  bg.addColorStop(1, 'rgba(0,0,0,0.9)');
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = alpha(site.accent, 0.38);
  ctx.stroke();

  ctx.save();
  ctx.translate(visualX + visualW / 2, visualY + visualH / 2 - 8);
  const scale = Math.min(2.55, visualW / (site.radius * 2.7));
  ctx.scale(scale, scale);
  drawSiteBody(ctx, site, time, true);
  ctx.restore();

  ctx.fillStyle = alpha(COLORS.ivory, 0.72);
  ctx.font = `600 10px ${FONT.body}`;
  ctx.textAlign = 'center';
  ctx.fillText(site.short, visualX + visualW / 2, visualY + visualH - 25);
  ctx.textAlign = 'left';

  const detailX = visualX + visualW + 24;
  const detailW = x + w - detailX - 28;
  ctx.fillStyle = charted ? COLORS.good : COLORS.brassBright;
  ctx.font = `800 11px ${FONT.body}`;
  ctx.fillText(charted ? 'CHART COMPLETE' : `SURVEY ${Math.round(scanAmount * 100)}%`, detailX, y + 112);
  drawBar(ctx, detailX, y + 122, detailW, 13, scanAmount, charted ? COLORS.good : site.accent, { label: charted ? 'inked' : 'incomplete' });

  ctx.fillStyle = COLORS.ivory;
  ctx.font = `500 13px ${FONT.body}`;
  const loreY = y + 158;
  const used = drawWrapped(ctx, charted ? site.lore : `${site.short} The close survey is unfinished; hold SPACE or the right mouse button while inside scanner range to resolve its signal.`, detailX, loreY, detailW, 18, 6);

  let yy = loreY + used * 18 + 18;
  ctx.fillStyle = COLORS.brassBright;
  ctx.font = `800 10px ${FONT.body}`;
  ctx.fillText(charted ? 'RECOVERED SURVEY VALUE' : 'PREDICTED SURVEY VALUE', detailX, yy);
  yy += 10;
  rewardChips(ctx, site.rewards, detailX, yy);
  yy += 38;

  if (charted && site.sample) {
    ctx.fillStyle = COLORS.verdigris;
    ctx.font = `800 10px ${FONT.body}`;
    ctx.fillText('FIELD SAMPLE', detailX, yy);
    yy += 16;
    ctx.fillStyle = alpha(COLORS.ivory, 0.7);
    ctx.font = `500 11px ${FONT.body}`;
    yy += drawWrapped(ctx, sampleTaken ? `Secured: ${site.sample.text}` : site.sample.text, detailX, yy, detailW, 15, 3) * 15 + 8;
  }

  roundedRect(ctx, detailX, yy, detailW, 68, 10);
  ctx.fillStyle = 'rgba(27,36,52,0.62)';
  ctx.fill();
  ctx.strokeStyle = alpha(COLORS.verdigris, 0.26);
  ctx.stroke();
  ctx.fillStyle = COLORS.verdigris;
  ctx.font = `800 9px ${FONT.body}`;
  ctx.fillText('WHAT THIS CHANGES NEXT', detailX + 12, yy + 17);
  ctx.fillStyle = alpha(COLORS.ivory, 0.7);
  ctx.font = `600 10px ${FONT.body}`;
  const revealNames = (site.rewards.reveal || []).map((id) => getSite(id)?.name).filter(Boolean);
  const consequence = charted
    ? `${revealNames.length ? `Rumor inked: ${revealNames.join(', ')}. ` : ''}${site.sample && !sampleTaken ? 'A field sample can still be secured for a second reward.' : 'The survey is complete; the chart can now route here deliberately.'}`
    : `A close survey will spend precious days but can convert this contact into data, supplies and new rumors. Danger is ${Math.round(site.danger * 100)}% in ${sector.weather}.`;
  drawWrapped(ctx, consequence, detailX + 12, yy + 35, detailW - 24, 14, 2);
  yy += 82;

  if (site.port) {
    ctx.fillStyle = COLORS.brassBright;
    ctx.font = `800 10px ${FONT.body}`;
    ctx.fillText('PORT LEDGER', detailX, yy);
    yy += 12;
    const fq = refuelQuote(run);
    const sq = restockQuote(run);
    const rq = repairQuote(run);
    const rowY = yy;
    drawButton(ctx, hitboxes, detailX, rowY, 138, 30, `FUEL · ${fq.cost}b`, { type: 'port-service', service: 'refuel' }, { disabled: fq.units < 1 || run.resources.brass < 2 });
    drawButton(ctx, hitboxes, detailX + 148, rowY, 138, 30, `STORES · ${sq.cost}b`, { type: 'port-service', service: 'restock' }, { disabled: sq.units < 1 || run.resources.brass < 4 });
    drawButton(ctx, hitboxes, detailX + 296, rowY, 138, 30, `REPAIR · ${rq.cost}b`, { type: 'port-service', service: 'repair' }, { disabled: rq.units < 1 || run.resources.brass < 3 });
    drawButton(ctx, hitboxes, detailX + 444, rowY, Math.min(138, detailW - 444), 30, 'SELL DATA', { type: 'port-service', service: 'sell-data' }, { disabled: run.resources.data <= 0 });
    yy += 42;
    drawButton(ctx, hitboxes, detailX, yy, 180, 32, 'OPEN OUTFITTING', { type: 'open-overlay', overlay: 'outfitting' }, { hot: true });
    drawButton(ctx, hitboxes, detailX + 192, yy, 180, 32, 'OPEN SORTIE BOARD', { type: 'open-overlay', overlay: 'contracts' });
  } else if (charted) {
    drawButton(ctx, hitboxes, detailX, yy, 188, 34, sampleTaken ? 'SAMPLE SECURED' : 'TAKE FIELD SAMPLE', { type: 'take-sample', site: site.id }, { disabled: Boolean(sampleTaken), hot: !sampleTaken });
    drawButton(ctx, hitboxes, detailX + 202, yy, 168, 34, 'INK AS DESTINATION', { type: 'chart-target', site: site.id });
  } else {
    drawButton(ctx, hitboxes, detailX, yy, 196, 34, 'INK AS DESTINATION', { type: 'chart-target', site: site.id }, { hot: true });
    ctx.fillStyle = alpha(COLORS.ivory, 0.5);
    ctx.font = `600 10px ${FONT.body}`;
    ctx.fillText('Scanning consumes precious travelling time; routes are decisions.', detailX + 214, yy + 20);
  }

  ctx.fillStyle = alpha(COLORS.ivory, 0.44);
  ctx.font = `600 9px ${FONT.body}`;
  ctx.fillText(`Position ${Math.round(site.x)}, ${Math.round(site.y)} · scan difficulty ${site.scan.toFixed(1)} · local weather: ${sector.weather}`, x + 30, y + h - 20);
}
