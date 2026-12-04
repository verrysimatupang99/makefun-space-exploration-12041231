import { COLORS, CONTENT_LINE, FONT, WORLD } from '../config.js';
import { alpha } from '../utils.js';
import { drawButton, drawOrnamentRule, drawPanel, roundedRect } from './canvas-tools.js';

export function drawTitleScreen(ctx, hitboxes, run, width, height, time, hasSave) {
  ctx.save();
  ctx.fillStyle = 'rgba(5,8,16,0.34)';
  ctx.fillRect(0, 0, width, height);

  const panelW = Math.min(760, width - 90);
  const panelH = Math.min(560, height - 90);
  const x = width / 2 - panelW / 2;
  const y = height / 2 - panelH / 2;
  drawPanel(ctx, x, y, panelW, panelH, { fill: 'rgba(10,15,27,0.91)', radius: 22, shadow: 30, lineWidth: 1.8 });

  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.brassBright;
  ctx.font = `700 11px ${FONT.body}`;
  ctx.fillText('THE SURVEY HOUSE OF KARANG LUMA PRESENTS', width / 2, y + 42);

  ctx.fillStyle = COLORS.ivory;
  ctx.font = `800 64px ${FONT.display}`;
  ctx.fillText('SAUJANA', width / 2, y + 112);
  ctx.fillStyle = COLORS.verdigris;
  ctx.font = `700 18px ${FONT.body}`;
  ctx.fillText('Cartographer of the Nusa Kala', width / 2, y + 145);
  drawOrnamentRule(ctx, x + 70, y + 172, panelW - 140);

  ctx.fillStyle = COLORS.brassBright;
  ctx.font = `800 12px ${FONT.body}`;
  ctx.fillText(CONTENT_LINE, width / 2, y + 198);

  ctx.fillStyle = alpha(COLORS.ivory, 0.82);
  ctx.font = `500 14px ${FONT.body}`;
  const premise = [
    'Pilot the crescent-sailed kiteship Purnama through seven living sectors of an original',
    'archipelago-in-space. Fuel, stores, hull and the season clock make every route a decision;',
    'each scan inks a wonder, reveals rumors, and changes where the next burn should go.',
  ];
  premise.forEach((line, i) => ctx.fillText(line, width / 2, y + 232 + i * 22));

  const cardY = y + 315;
  const cardW = (panelW - 116) / 3;
  const cards = [
    ['ROUTE', 'Click space or the chart to commit the autohelm. Drift is real; braking costs time.'],
    ['SCAN', 'Hold SPACE or right mouse. Bronze rings answer with discoveries, hazards and hidden rumors.'],
    ['RETURN', `Chart ${WORLD.campaignTarget} wonders and come home before Day ${WORLD.deadlineDay} to complete the campaign.`],
  ];
  cards.forEach(([title, body], i) => {
    const cx = x + 40 + i * (cardW + 18);
    roundedRect(ctx, cx, cardY, cardW, 104, 12);
    ctx.fillStyle = 'rgba(23,32,47,0.72)';
    ctx.fill();
    ctx.strokeStyle = alpha(i === 0 ? COLORS.verdigris : i === 1 ? COLORS.brass : COLORS.hibiscus, 0.48);
    ctx.stroke();
    ctx.fillStyle = i === 0 ? COLORS.verdigris : i === 1 ? COLORS.brassBright : COLORS.hibiscus;
    ctx.font = `800 10px ${FONT.body}`;
    ctx.fillText(title, cx + cardW / 2, cardY + 21);
    ctx.fillStyle = alpha(COLORS.ivory, 0.72);
    ctx.font = `500 10px ${FONT.body}`;
    const words = body.split(' ');
    let line = '';
    let yy = cardY + 42;
    for (const word of words) {
      if (ctx.measureText(line + word).width > cardW - 22) {
        ctx.fillText(line, cx + cardW / 2, yy);
        yy += 13;
        line = '';
      }
      line += `${word} `;
    }
    ctx.fillText(line, cx + cardW / 2, yy);
  });

  const buttonY = y + panelH - 92;
  if (hasSave) {
    drawButton(ctx, hitboxes, width / 2 - 176, buttonY, 160, 42, 'CONTINUE SURVEY', { type: 'start' }, { hot: true, size: 13 });
    drawButton(ctx, hitboxes, width / 2 + 16, buttonY, 160, 42, 'NEW EXPEDITION', { type: 'new-run' }, { size: 13 });
  } else {
    drawButton(ctx, hitboxes, width / 2 - 105, buttonY, 210, 42, 'BEGIN EXPEDITION', { type: 'start' }, { hot: true, size: 13 });
  }

  ctx.fillStyle = alpha(COLORS.ivory, 0.48);
  ctx.font = `600 10px ${FONT.body}`;
  ctx.fillText('WASD thrust · mouse plots courses · E inspects · TAB chart · procedural bell audio begins after input', width / 2, y + panelH - 26);
  ctx.restore();
}
