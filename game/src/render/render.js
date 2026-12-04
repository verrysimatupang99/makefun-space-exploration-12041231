import { drawBackground, drawCurrentLanes } from './background.js';
import { drawSites } from './bodies.js';
import { beginWorld, endWorld } from './camera.js';
import { drawScanField, drawWorldEffects } from './effects-layer.js';
import { drawHud } from './hud.js';
import { drawKiteship } from './ship.js';
import { drawChartPanel } from './chart-panel.js';
import { drawContractsPanel } from './contracts-panel.js';
import { drawJournalPanel } from './journal-panel.js';
import { drawOutfittingPanel } from './outfitting-panel.js';
import { drawOutcomeScreen } from './outcome-screen.js';
import { drawSitePanel } from './site-panel.js';
import { drawTitleScreen } from './title-screen.js';

function drawOverlayShade(ctx, width, height) {
  ctx.fillStyle = 'rgba(3,5,11,0.42)';
  ctx.fillRect(0, 0, width, height);
}

export function renderGame(ctx, run, width, height, time, hasSave = false) {
  const hitboxes = [];
  drawBackground(ctx, run, width, height, time);

  beginWorld(ctx, run, width, height);
  drawCurrentLanes(ctx, time);
  drawSites(ctx, run, width, height, time);
  drawScanField(ctx, run, time);
  drawWorldEffects(ctx, run);
  drawKiteship(ctx, run, time);
  endWorld(ctx);

  if (run.mode !== 'title') {
    drawHud(ctx, hitboxes, run, width, height);
  }

  if (run.mode === 'title') {
    drawTitleScreen(ctx, hitboxes, run, width, height, time, hasSave);
  } else if (run.mode === 'outcome') {
    drawOverlayShade(ctx, width, height);
    drawOutcomeScreen(ctx, hitboxes, run, width, height, time);
  } else if (run.overlay) {
    drawOverlayShade(ctx, width, height);
    if (run.overlay === 'chart') drawChartPanel(ctx, hitboxes, run, width, height, time);
    if (run.overlay === 'contracts') drawContractsPanel(ctx, hitboxes, run, width, height);
    if (run.overlay === 'journal') drawJournalPanel(ctx, hitboxes, run, width, height);
    if (run.overlay === 'outfitting') drawOutfittingPanel(ctx, hitboxes, run, width, height);
    if (run.overlay === 'site') drawSitePanel(ctx, hitboxes, run, width, height, time);
  }

  return hitboxes;
}
