import { ECONOMY, SCAN, SHIP } from './config.js';
import { upgrades } from './data/upgrades.js';

const upgradeById = new Map(upgrades.map((upgrade) => [upgrade.id, upgrade]));

export function getUpgrade(id) {
  return upgradeById.get(id);
}

export function shipCapabilities(run) {
  const caps = {
    fuelCap: ECONOMY.fuelCap,
    hullCap: ECONOMY.hullCap,
    storesCap: ECONOMY.storesCap,
    thrust: SHIP.thrust,
    maxSpeed: SHIP.maxSpeed,
    brake: SHIP.brake,
    scanRange: SCAN.baseRange,
    scanRate: SCAN.baseRate,
    senseFactor: SCAN.senseFactor,
    fuelUseFactor: 1,
    autoFuelFactor: 1,
    damageFactor: 1,
    stormStability: 1,
    storesRegen: 0,
  };
  for (const id of run.upgrades) {
    const upgrade = upgradeById.get(id);
    if (!upgrade) continue;
    const e = upgrade.effects;
    caps.fuelCap += e.fuelCap || 0;
    caps.hullCap += e.hullCap || 0;
    caps.storesCap += e.storesCap || 0;
    caps.thrust += e.thrust || 0;
    caps.scanRange += e.scanRange || 0;
    caps.senseFactor *= e.senseFactor || 1;
    caps.scanRate *= e.scanRateFactor || 1;
    caps.maxSpeed *= e.speedFactor || 1;
    caps.brake *= e.brakeFactor || 1;
    caps.fuelUseFactor *= e.fuelUseFactor || 1;
    caps.autoFuelFactor *= e.autoFuelFactor || 1;
    caps.damageFactor *= e.damageFactor || 1;
    caps.stormStability *= e.stormStability || 1;
    caps.storesRegen += e.storesRegen || 0;
  }
  return caps;
}

export function upgradeLockedReason(run, upgrade) {
  if (run.upgrades.includes(upgrade.id)) return 'fitted';
  if (upgrade.requires && !run.upgrades.includes(upgrade.requires)) return `requires ${getUpgrade(upgrade.requires)?.name || upgrade.requires}`;
  if (run.resources.brass < upgrade.cost) return `needs ${upgrade.cost} brass`;
  return null;
}

export function refuelQuote(run) {
  const caps = shipCapabilities(run);
  const missing = Math.max(0, caps.fuelCap - run.resources.fuel);
  return { units: missing, cost: Math.ceil(missing * ECONOMY.fuelPrice) };
}

export function restockQuote(run) {
  const caps = shipCapabilities(run);
  const missing = Math.max(0, caps.storesCap - run.resources.stores);
  return { units: missing, cost: Math.ceil(missing * ECONOMY.storePrice) };
}

export function repairQuote(run) {
  const caps = shipCapabilities(run);
  const missing = Math.max(0, caps.hullCap - run.resources.hull);
  return { units: missing, cost: Math.ceil(missing * ECONOMY.repairPrice) };
}
