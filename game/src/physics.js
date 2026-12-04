import { SHIP, WORLD } from './config.js';
import { shipCapabilities } from './economy.js';
import { checkExpeditionFailure, clampResources, failCampaign } from './progression.js';
import { getSite, nearestSite, sectorAt } from './world.js';
import { angleTo, clamp, distanceXY, normalizeAngle } from './utils.js';
import { isDown } from './input.js';

function addThrustEffect(run, x, y, heading, strong) {
  if (run.effects.length > 180) return;
  run.effects.push({
    type: 'thrust',
    x: x - Math.cos(heading) * 26,
    y: y - Math.sin(heading) * 26,
    vx: -Math.cos(heading) * (34 + Math.random() * 35) + (Math.random() - 0.5) * 24,
    vy: -Math.sin(heading) * (34 + Math.random() * 35) + (Math.random() - 0.5) * 24,
    color: strong ? '#ffd37a' : '#42a69a',
    age: 0,
    ttl: strong ? 0.65 : 0.45,
    size: strong ? 4.5 : 3,
  });
}

export function updatePhysics(run, input, dt) {
  if (run.mode !== 'playing' || run.overlay) return;
  const caps = shipCapabilities(run);
  const ship = run.ship;
  const dayDelta = dt / WORLD.secondsPerDay;
  run.day += dayDelta;
  run.resources.stores -= dayDelta * 1.0;
  if (caps.storesRegen) run.resources.stores += dayDelta * caps.storesRegen;

  const left = isDown(input, 'a', 'ArrowLeft') ? 1 : 0;
  const right = isDown(input, 'd', 'ArrowRight') ? 1 : 0;
  const up = isDown(input, 'w', 'ArrowUp') ? 1 : 0;
  const down = isDown(input, 's', 'ArrowDown') ? 1 : 0;
  let ax = right - left;
  let ay = down - up;
  const manual = ax !== 0 || ay !== 0;
  let auto = false;

  if (manual) {
    ship.target = null;
    const len = Math.hypot(ax, ay) || 1;
    ax /= len;
    ay /= len;
  } else if (ship.target) {
    const d = distanceXY(ship.x, ship.y, ship.target.x, ship.target.y);
    if (d < 28) {
      ship.target = null;
    } else {
      const angle = angleTo(ship.x, ship.y, ship.target.x, ship.target.y);
      const desiredSpeed = clamp(d * 1.15, 0, caps.maxSpeed * 0.72);
      ax = (Math.cos(angle) * desiredSpeed - ship.vx) / Math.max(1, caps.thrust);
      ay = (Math.sin(angle) * desiredSpeed - ship.vy) / Math.max(1, caps.thrust);
      const correction = Math.hypot(ax, ay);
      if (correction > 1) {
        ax /= correction;
        ay /= correction;
      }
      auto = correction > 0.08;
    }
  }

  const thrusting = (manual || auto) && run.resources.fuel > 0.02;
  if (thrusting) {
    const use = (auto ? SHIP.autoFuelUse * caps.autoFuelFactor : SHIP.baseFuelUse) * caps.fuelUseFactor;
    run.resources.fuel -= use * dt;
    ship.vx += ax * caps.thrust * dt;
    ship.vy += ay * caps.thrust * dt;
    ship.burn += dt;
    run.stats.thrustTime += dt;
    run.stats.longestBurn = Math.max(run.stats.longestBurn, ship.burn);
    if (Math.random() < dt * (manual ? 28 : 18)) addThrustEffect(run, ship.x, ship.y, ship.heading, manual);
  } else {
    ship.burn = 0;
  }

  if (isDown(input, 'Shift')) {
    const brake = Math.pow(1 - clamp(caps.brake, 0, 0.95), dt * 6);
    ship.vx *= brake;
    ship.vy *= brake;
  }

  ship.vx *= Math.pow(SHIP.drag, dt * 60);
  ship.vy *= Math.pow(SHIP.drag, dt * 60);
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > caps.maxSpeed) {
    ship.vx = (ship.vx / speed) * caps.maxSpeed;
    ship.vy = (ship.vy / speed) * caps.maxSpeed;
  }

  const ox = ship.x;
  const oy = ship.y;
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  run.stats.distance += distanceXY(ox, oy, ship.x, ship.y);

  if (ship.x < 30 || ship.x > WORLD.width - 30) {
    ship.x = clamp(ship.x, 30, WORLD.width - 30);
    ship.vx *= -0.35;
  }
  if (ship.y < 30 || ship.y > WORLD.height - 30) {
    ship.y = clamp(ship.y, 30, WORLD.height - 30);
    ship.vy *= -0.35;
  }

  if (speed > 8) {
    const targetHeading = Math.atan2(ship.vy, ship.vx);
    ship.heading += normalizeAngle(targetHeading - ship.heading) * clamp(dt / SHIP.turnDamp, 0, 1);
  } else if (ship.target) {
    const targetHeading = angleTo(ship.x, ship.y, ship.target.x, ship.target.y);
    ship.heading += normalizeAngle(targetHeading - ship.heading) * clamp(dt * 2.2, 0, 1);
  }

  const sector = sectorAt(ship.x, ship.y);
  if (!run.stats.sectorsVisited[sector.id]) {
    run.stats.sectorsVisited[sector.id] = true;
    run.notifications.push({ text: `Entered ${sector.name}`, tone: 'verdigris', ttl: 4, age: 0 });
    run.log.unshift({ day: run.day, tone: 'verdigris', text: `Entered ${sector.name}, ${sector.epithet}: ${sector.description}` });
    run.stats.logEntries += 1;
  }
  ship.lastSector = sector.id;

  const instability = caps.stormStability;
  let hazardRate = sector.danger * 0.13 * instability;
  const close = nearestSite(run, ship.x, ship.y, { onlyVisible: false });
  if (close) {
    const site = close.site;
    const edgeDistance = distanceXY(ship.x, ship.y, site.x, site.y) - site.radius;
    if (edgeDistance < 80 && site.danger > 0.2) {
      hazardRate += (1 - clamp(edgeDistance / 80, 0, 1)) * site.danger * 0.55 * instability;
    }
    if (edgeDistance < 18 && speed > SHIP.collisionSpeed) {
      const damage = (speed - SHIP.collisionSpeed) * 0.055;
      run.resources.hull -= damage;
      run.stats.collisions += 1;
      ship.vx *= -0.28;
      ship.vy *= -0.28;
      run.effects.push({ type: 'impact', x: ship.x, y: ship.y, color: '#e65f52', age: 0, ttl: 0.8, size: damage });
      run.notifications.push({ text: `Hull impact near ${site.name}`, tone: 'danger', ttl: 3, age: 0 });
    }
  }
  if (hazardRate > 0) {
    run.resources.hull -= hazardRate * dt * caps.damageFactor;
    if (Math.random() < dt * sector.danger * 4) {
      run.effects.push({
        type: 'weather',
        x: ship.x + (Math.random() - 0.5) * 180,
        y: ship.y + (Math.random() - 0.5) * 150,
        vx: (Math.random() - 0.5) * 30,
        vy: (Math.random() - 0.5) * 30,
        color: sector.color,
        age: 0,
        ttl: 0.8,
        size: 2 + sector.danger * 5,
      });
    }
  }

  clampResources(run);
  if (run.resources.fuel <= 0.02 && speed < 8) {
    if (!run.rescueUsed && run.resources.brass >= 55) {
      run.rescueUsed = true;
      run.resources.brass -= 55;
      run.resources.fuel = 15;
      run.stats.rescues += 1;
      run.notifications.push({ text: 'Emergency tug hired: -55 brass, +15 fuel', tone: 'danger', ttl: 5, age: 0 });
      run.log.unshift({ day: run.day, tone: 'danger', text: 'Emergency tug from a passing lamp-skiff costs 55 brass and leaves only 15 fuel in the tanks.' });
      run.stats.logEntries += 1;
    } else {
      run.resources.fuel = 0;
      failCampaign(run, 'fuel');
    }
  }
  checkExpeditionFailure(run);
}
