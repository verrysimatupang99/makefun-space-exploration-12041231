import { clamp } from './utils.js';

export function updateEffects(run, dt) {
  for (const effect of run.effects) {
    effect.age += dt;
    effect.x += (effect.vx || 0) * dt;
    effect.y += (effect.vy || 0) * dt;
  }
  run.effects = run.effects.filter((effect) => effect.age < effect.ttl).slice(-220);
  for (const note of run.notifications) note.age += dt;
  run.notifications = run.notifications.filter((note) => note.age < note.ttl);
}

export function spawnScanBurst(run, x, y, color) {
  for (let i = 0; i < 24; i += 1) {
    const angle = (i / 24) * Math.PI * 2;
    run.effects.push({
      type: 'burst',
      x,
      y,
      vx: Math.cos(angle) * (55 + (i % 5) * 9),
      vy: Math.sin(angle) * (55 + (i % 5) * 9),
      color,
      age: 0,
      ttl: 1.1,
      size: 3 + (i % 3),
    });
  }
}

export function effectAlpha(effect) {
  return clamp(1 - effect.age / effect.ttl, 0, 1);
}
