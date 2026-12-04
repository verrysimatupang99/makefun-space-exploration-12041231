import { shipCapabilities } from './economy.js';
import { discoverSite, markSiteSensed } from './progression.js';
import { sites } from './data/catalog.js';
import { chooseScanTarget, isSiteCharted } from './world.js';
import { distanceXY } from './utils.js';
import { isDown } from './input.js';

export function updateScanning(run, input, dt) {
  if (run.mode !== 'playing' || run.overlay) {
    run.scanning.active = false;
    return;
  }
  const caps = shipCapabilities(run);
  const ship = run.ship;
  const scanRange = caps.scanRange;
  const senseRange = scanRange * caps.senseFactor;

  const wantsScan = isDown(input, ' ') || input.mouse.rightDown;
  if (wantsScan) {
    for (const site of sites) {
      if (run.knownSites[site.id]) continue;
      const d = distanceXY(ship.x, ship.y, site.x, site.y) - site.radius;
      if (d < senseRange) markSiteSensed(run, site);
    }
  }

  const target = chooseScanTarget(run, ship.x, ship.y, scanRange);
  run.scanning.range = scanRange;
  run.scanning.targetId = target?.site.id || null;

  if (!wantsScan) {
    run.scanning.active = false;
    run.scanning.amount = Math.max(0, run.scanning.amount - dt * 0.7);
    run.scanning.pulse = Math.max(0, run.scanning.pulse - dt * 1.4);
    return;
  }

  run.scanning.active = true;
  run.scanning.pulse += dt;
  run.stats.scanTime += dt;
  if (!target) {
    run.scanning.siteId = null;
    run.scanning.amount = Math.max(0, run.scanning.amount - dt * 0.5);
    return;
  }

  const { site, distance } = target;
  const closeBonus = distance < 80 ? 1.35 : 1;
  const hazardPenalty = site.danger > 0.45 ? 0.88 : 1;
  const gain = (caps.scanRate * closeBonus * hazardPenalty * dt) / Math.max(1.2, site.scan);
  const current = run.scanProgress[site.id] || 0;
  run.scanProgress[site.id] = Math.min(1, current + gain);
  run.scanning.siteId = site.id;
  run.scanning.amount = run.scanProgress[site.id];

  if (Math.random() < dt * 18) {
    const angle = Math.random() * Math.PI * 2;
    run.effects.push({
      type: 'scan-mote',
      x: ship.x + Math.cos(angle) * (scanRange * (0.35 + Math.random() * 0.55)),
      y: ship.y + Math.sin(angle) * (scanRange * (0.35 + Math.random() * 0.55)),
      vx: Math.cos(angle) * 8,
      vy: Math.sin(angle) * 8,
      color: site.accent,
      age: 0,
      ttl: 0.75,
      size: 2.4,
    });
  }

  if (run.scanProgress[site.id] >= 1 && !isSiteCharted(run, site)) {
    run.scanning.amount = 0;
    discoverSite(run, site);
  }
}
