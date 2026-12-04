import { createAudio } from './audio.js';
import { performUiAction, openNearestSite } from './actions.js';
import { updateCamera, screenToWorld } from './render/camera.js';
import { hitTest } from './render/canvas-tools.js';
import { renderGame } from './render/render.js';
import { updateEffects } from './effects.js';
import { createInput, wasPressed } from './input.js';
import { updatePhysics } from './physics.js';
import { updateScanning } from './scanning.js';
import { clearSavedRun, createNewRun, loadRun, saveRun } from './state.js';
import { prepareShotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const input = createInput(canvas);
const audio = createAudio();
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

let width = 0;
let height = 0;
let hitboxes = [];
let saveTimer = 0;
let lastTime = performance.now();

function resize() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.max(1, Math.floor(width * ratio));
  canvas.height = Math.max(1, Math.floor(height * ratio));
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

const saved = shotName ? null : loadRun();
let run = saved || createNewRun();
let hasSave = Boolean(saved);
if (!shotName) run.mode = 'title';
if (shotName) prepareShotState(run, shotName);

function resetRun(startPlaying = true) {
  clearSavedRun();
  run = createNewRun();
  run.mode = startPlaying ? 'playing' : 'title';
  hasSave = false;
}

function handleActionResult(result) {
  if (!result) return;
  if (result.reset) resetRun(true);
  if (result.sound && run.ui.sound) audio.event(result.sound);
}

function toggleOverlay(name) {
  if (run.mode !== 'playing') return;
  run.overlay = run.overlay === name ? null : name;
  if (run.ui.sound) audio.event('open');
}

function processKeyboard() {
  if (wasPressed(input, 'Enter') && run.mode === 'title') {
    run.mode = 'playing';
    if (run.ui.sound) audio.event('open');
    return;
  }
  if (wasPressed(input, 'Escape')) {
    if (run.overlay) {
      run.overlay = null;
      run.interaction = null;
    } else if (run.mode === 'playing') {
      saveRun(run);
      run.mode = 'title';
      hasSave = true;
    }
    return;
  }
  if (run.mode !== 'playing') return;
  if (wasPressed(input, 'Tab', 'm')) toggleOverlay('chart');
  if (wasPressed(input, 'c')) toggleOverlay('contracts');
  if (wasPressed(input, 'j')) toggleOverlay('journal');
  if (wasPressed(input, 'u')) toggleOverlay('outfitting');
  if (wasPressed(input, 'e') && !run.overlay) {
    if (openNearestSite(run) && run.ui.sound) audio.event('open');
  }
}

function processClick() {
  if (!input.click) return;
  audio.unlock();
  const click = input.click;
  const box = hitTest(hitboxes, click.x, click.y);
  if (box) {
    handleActionResult(performUiAction(run, box.action));
    return;
  }
  if (run.mode === 'playing' && !run.overlay) {
    const point = screenToWorld(run, width, height, click.x, click.y);
    run.ship.target = point;
    run.stats.autohelms += 1;
    run.effects.push({ type: 'sample', x: point.x, y: point.y, color: '#42a69a', age: 0, ttl: 0.9 });
    if (run.ui.sound) audio.event('click');
  }
}

function update(dt) {
  processKeyboard();
  processClick();
  if (!shotName) {
    updatePhysics(run, input, dt);
    updateScanning(run, input, dt);
  }
  updateEffects(run, dt);
  updateCamera(run, dt, width, height);
  if (run.ui.sound) audio.update(dt, run);
  if (!shotName && run.mode === 'playing') {
    saveTimer += dt;
    if (saveTimer > 5) {
      saveTimer = 0;
      saveRun(run);
      hasSave = true;
    }
  }
}

function draw(time) {
  hitboxes = renderGame(ctx, run, width, height, time, hasSave);
  const scan = run.scanning?.amount ? ` Scan ${Math.round(run.scanning.amount * 100)} percent.` : '';
  statusLine.textContent = `${run.mode}. Day ${Math.floor(run.day)}. Fuel ${Math.round(run.resources.fuel)}. ${run.stats.scans} wonders charted.${scan}`;
}

function frame(time) {
  const dt = Math.min(0.05, Math.max(0.001, (time - lastTime) / 1000));
  lastTime = time;
  update(dt);
  draw(time);
  input.endFrame();
  requestAnimationFrame(frame);
}

window.__saujanaDiagnostics = () => ({
  mode: run.mode,
  overlay: run.overlay,
  day: run.day,
  fuel: run.resources.fuel,
  hull: run.resources.hull,
  stores: run.resources.stores,
  brass: run.resources.brass,
  data: run.resources.data,
  ship: { x: run.ship.x, y: run.ship.y, vx: run.ship.vx, vy: run.ship.vy, target: run.ship.target },
  scans: run.stats.scans,
  autohelms: run.stats.autohelms,
  logEntries: run.stats.logEntries,
  feats: run.feats.length,
  upgrades: run.upgrades.length,
  acceptedSorties: run.acceptedSorties.length,
  completedSorties: run.completedSorties.length,
  knownSites: Object.keys(run.knownSites).length,
  interaction: run.interaction,
  outcome: run.outcome,
});

window.addEventListener('resize', resize);
resize();
requestAnimationFrame(frame);
