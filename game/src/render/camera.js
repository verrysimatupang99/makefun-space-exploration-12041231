import { lerp } from '../utils.js';

export function updateCamera(run, dt, width, height) {
  const targetX = run.ship.x;
  const targetY = run.ship.y;
  const follow = Math.min(1, dt * 4.8);
  run.camera.x = lerp(run.camera.x, targetX, follow);
  run.camera.y = lerp(run.camera.y, targetY, follow);
  run.camera.zoom = 1;
}

export function beginWorld(ctx, run, width, height) {
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(run.camera.zoom, run.camera.zoom);
  ctx.translate(-run.camera.x, -run.camera.y);
}

export function endWorld(ctx) {
  ctx.restore();
}

export function worldToScreen(run, width, height, x, y) {
  return {
    x: width / 2 + (x - run.camera.x) * run.camera.zoom,
    y: height / 2 + (y - run.camera.y) * run.camera.zoom,
  };
}

export function screenToWorld(run, width, height, x, y) {
  return {
    x: run.camera.x + (x - width / 2) / run.camera.zoom,
    y: run.camera.y + (y - height / 2) / run.camera.zoom,
  };
}
