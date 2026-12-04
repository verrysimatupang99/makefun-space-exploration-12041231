import { WORLD } from './config.js';
import { sorties } from './data/catalog.js';
import { feats } from './data/feats.js';
import { getUpgrade, refuelQuote, repairQuote, restockQuote, shipCapabilities, upgradeLockedReason } from './economy.js';
import { getSite } from './world.js';
import { clamp } from './utils.js';

const sortieById = new Map(sorties.map((sortie) => [sortie.id, sortie]));

export function addLog(run, text, tone = 'ivory') {
  run.log.unshift({ day: run.day, text, tone });
  run.log = run.log.slice(0, 80);
  run.stats.logEntries += 1;
}

export function notify(run, text, tone = 'brass') {
  run.notifications.push({ text, tone, ttl: 4.5, age: 0 });
  run.notifications = run.notifications.slice(-5);
}

export function clampResources(run) {
  const caps = shipCapabilities(run);
  run.resources.fuel = clamp(run.resources.fuel, 0, caps.fuelCap);
  run.resources.hull = clamp(run.resources.hull, 0, caps.hullCap);
  run.resources.stores = clamp(run.resources.stores, 0, caps.storesCap);
  run.resources.brass = Math.max(0, Math.round(run.resources.brass));
  run.resources.data = Math.max(0, Math.round(run.resources.data));
  if (run.resources.stores >= caps.storesCap - 0.01) run.stats.storesFilled = Math.max(1, run.stats.storesFilled);
}

export function applyRewards(run, rewards = {}, source = 'reward') {
  if (rewards.data) {
    run.resources.data += rewards.data;
    if (rewards.data > 0) run.stats.dataEarned += rewards.data;
  }
  if (rewards.brass) {
    run.resources.brass += rewards.brass;
    if (rewards.brass > 0) run.stats.brassEarned += rewards.brass;
  }
  if (rewards.fuel) run.resources.fuel += rewards.fuel;
  if (rewards.stores) run.resources.stores += rewards.stores;
  if (rewards.hull) run.resources.hull += rewards.hull;
  clampResources(run);
  if (rewards.reveal) {
    for (const id of rewards.reveal) revealSite(run, id, source);
  }
}

export function revealSite(run, id, source = 'scan') {
  const site = getSite(id);
  if (!site) return false;
  const fresh = !run.revealedSites[id] || !run.knownSites[id];
  run.revealedSites[id] = true;
  run.knownSites[id] = true;
  if (fresh && site.hidden) {
    run.stats.deepReveals += 1;
    addLog(run, `${site.name} surfaces from rumor after ${source}. Its position is now inked on the chart.`, 'mangosteen');
    notify(run, `Hidden wonder revealed: ${site.name}`, 'mangosteen');
  }
  return fresh;
}

export function markSiteSensed(run, site) {
  if (run.knownSites[site.id]) return false;
  if (site.hidden && !run.revealedSites[site.id]) return false;
  run.knownSites[site.id] = true;
  addLog(run, `${site.name} answers the wide scan: ${site.short}`, 'dim');
  notify(run, `New contact: ${site.name}`, 'verdigris');
  return true;
}

export function discoverSite(run, site) {
  if (run.discovered[site.id]) return false;
  run.discovered[site.id] = { day: run.day, sample: false };
  delete run.scanProgress[site.id];
  run.stats.scans += 1;
  run.stats.sitesScanned[site.id] = true;
  run.stats.scansBySector[site.sector] = (run.stats.scansBySector[site.sector] || 0) + 1;
  for (const tag of site.tags) run.stats.scansByTag[tag] = (run.stats.scansByTag[tag] || 0) + 1;
  if (site.hidden) run.stats.hiddenScans += 1;
  if (site.tags.includes('storm') || site.danger >= 0.4) run.stats.stormScans += 1;
  if (run.resources.fuel <= 12) run.stats.lowFuelScans += 1;
  if (run.resources.hull <= 30) run.stats.closeHullScans += 1;

  applyRewards(run, site.rewards, `${site.name}`);
  const rewardBits = [];
  if (site.rewards.data) rewardBits.push(`+${site.rewards.data} data`);
  if (site.rewards.brass) rewardBits.push(`+${site.rewards.brass} brass`);
  if (site.rewards.fuel) rewardBits.push(`+${site.rewards.fuel} fuel`);
  if (site.rewards.stores) rewardBits.push(`+${site.rewards.stores} stores`);
  addLog(run, `CHARTED ${site.name} — ${site.lore} ${rewardBits.length ? `Recovered ${rewardBits.join(', ')}.` : ''}`, 'discovery');
  notify(run, `Discovery landed: ${site.name}`, 'discovery');
  run.effects.push({ type: 'discovery', x: site.x, y: site.y, color: site.accent, age: 0, ttl: 2.8 });
  refreshProgression(run);
  return true;
}

export function takeSample(run, site) {
  const record = run.discovered[site.id];
  if (!record || record.sample) return false;
  record.sample = true;
  run.samples[site.id] = true;
  run.stats.samplesTaken += 1;
  applyRewards(run, site.sample || {}, `${site.name} sample`);
  addLog(run, `Sample secured at ${site.name}: ${site.sample?.text || 'a careful specimen joins the hold.'}`, 'verdigris');
  notify(run, `Sample secured: ${site.name}`, 'verdigris');
  run.effects.push({ type: 'sample', x: site.x, y: site.y, color: site.color, age: 0, ttl: 1.8 });
  refreshProgression(run);
  return true;
}

export function objectiveProgress(run, objective) {
  let value = 0;
  let target = objective.target || 1;
  if (objective.type === 'scan-count') value = run.stats.scans;
  if (objective.type === 'scan-site') value = run.discovered[objective.site] ? 1 : 0;
  if (objective.type === 'scan-tag') value = run.stats.scansByTag[objective.tag] || 0;
  if (objective.type === 'scan-sector') value = run.stats.scansBySector[objective.sector] || 0;
  if (objective.type === 'scan-hidden') value = run.stats.hiddenScans;
  if (objective.type === 'upgrade-count') value = run.stats.upgradesBought;
  if (objective.type === 'feat-count') value = run.feats.length;
  if (objective.type === 'dock-site') value = run.stats.docksBySite[objective.site] || 0;
  return { value: Math.min(value, target), raw: value, target, done: value >= target };
}

export function sortieState(run, sortie) {
  const objectives = sortie.objectives.map((objective) => ({ ...objective, progress: objectiveProgress(run, objective) }));
  return {
    sortie,
    objectives,
    accepted: run.acceptedSorties.includes(sortie.id),
    completed: run.completedSorties.includes(sortie.id),
    unlocked: run.stats.sortiesCompleted >= sortie.unlockSorties,
    done: objectives.every((objective) => objective.progress.done),
  };
}

export function acceptSortie(run, id) {
  const sortie = sortieById.get(id);
  if (!sortie) return { ok: false, message: 'Unknown sortie.' };
  const state = sortieState(run, sortie);
  if (state.completed) return { ok: false, message: 'That sortie is already complete.' };
  if (state.accepted) return { ok: false, message: 'That sortie is already active.' };
  if (!state.unlocked) return { ok: false, message: `Complete ${sortie.unlockSorties} sorties to unlock it.` };
  if (run.acceptedSorties.length >= 3) return { ok: false, message: 'The expedition can pursue 3 active sorties.' };
  run.acceptedSorties.push(id);
  addLog(run, `Accepted “${sortie.name}” from ${sortie.giver}: ${sortie.summary}`, 'brass');
  notify(run, `Sortie accepted: ${sortie.name}`, 'brass');
  refreshProgression(run);
  return { ok: true, message: 'Sortie accepted.' };
}

function completeSortie(run, sortie) {
  run.acceptedSorties = run.acceptedSorties.filter((id) => id !== sortie.id);
  run.completedSorties.push(sortie.id);
  run.stats.sortiesCompleted = run.completedSorties.length;
  applyRewards(run, sortie.reward, `sortie “${sortie.name}”`);
  const rewardText = Object.entries(sortie.reward).filter(([, v]) => v).map(([k, v]) => `+${v} ${k}`).join(', ');
  addLog(run, `SORTIE COMPLETE — “${sortie.name}”. ${sortie.giver} pays ${rewardText}.`, 'complete');
  notify(run, `Sortie complete: ${sortie.name}`, 'complete');
  run.effects.push({ type: 'sortie', x: run.ship.x, y: run.ship.y, color: '#ffd37a', age: 0, ttl: 2.6 });
}

export function updateSorties(run) {
  let changed = false;
  for (const id of [...run.acceptedSorties]) {
    const sortie = sortieById.get(id);
    if (!sortie) continue;
    const state = sortieState(run, sortie);
    if (!state.completed && state.done) {
      completeSortie(run, sortie);
      changed = true;
    }
  }
  return changed;
}

export function updateFeats(run) {
  const newly = [];
  for (const feat of feats) {
    if (run.feats.includes(feat.id)) continue;
    let passed = false;
    try {
      passed = Boolean(feat.test(run));
    } catch {
      passed = false;
    }
    if (passed) {
      run.feats.push(feat.id);
      run.featLog[feat.id] = run.day;
      newly.push(feat);
    }
  }
  for (const feat of newly) {
    addLog(run, `FEAT EARNED — ${feat.name}: ${feat.blurb}`, 'feat');
    notify(run, `Feat earned: ${feat.name}`, 'feat');
  }
  return newly;
}

export function refreshProgression(run) {
  updateFeats(run);
  updateSorties(run);
  updateFeats(run);
}

export function buyUpgrade(run, id) {
  const upgrade = getUpgrade(id);
  if (!upgrade) return { ok: false, message: 'Unknown upgrade.' };
  const locked = upgradeLockedReason(run, upgrade);
  if (locked) return { ok: false, message: locked };
  run.resources.brass -= upgrade.cost;
  run.upgrades.push(id);
  run.stats.upgradesBought = run.upgrades.length;
  clampResources(run);
  addLog(run, `Shipwright work complete: ${upgrade.name}. ${upgrade.summary}`, 'brass');
  notify(run, `Upgrade fitted: ${upgrade.name}`, 'brass');
  refreshProgression(run);
  return { ok: true, message: 'Upgrade fitted.' };
}

export function performPortService(run, service) {
  const caps = shipCapabilities(run);
  if (service === 'refuel') {
    const quote = refuelQuote(run);
    const affordable = Math.floor(run.resources.brass / 1.4);
    const units = Math.min(quote.units, affordable);
    if (units <= 0.5) return { ok: false, message: 'No fuel needed or no brass available.' };
    const cost = Math.ceil(units * 1.4);
    run.resources.brass -= cost;
    run.resources.fuel += units;
    addLog(run, `Fuelled ${Math.round(units)} units for ${cost} brass.`, 'dim');
  } else if (service === 'restock') {
    const quote = restockQuote(run);
    const affordable = Math.floor(run.resources.brass / 3.5);
    const units = Math.min(quote.units, affordable);
    if (units <= 0.5) return { ok: false, message: 'No stores needed or no brass available.' };
    const cost = Math.ceil(units * 3.5);
    run.resources.brass -= cost;
    run.resources.stores += units;
    addLog(run, `Restocked ${Math.round(units)} stores for ${cost} brass.`, 'dim');
  } else if (service === 'repair') {
    const quote = repairQuote(run);
    const affordable = Math.floor(run.resources.brass / 2.2);
    const units = Math.min(quote.units, affordable);
    if (units <= 0.5) return { ok: false, message: 'No repair needed or no brass available.' };
    const cost = Math.ceil(units * 2.2);
    run.resources.brass -= cost;
    run.resources.hull += units;
    addLog(run, `Repaired ${Math.round(units)} hull for ${cost} brass.`, 'dim');
  } else if (service === 'sell-data') {
    if (run.resources.data <= 0) return { ok: false, message: 'No survey data to sell.' };
    const amount = run.resources.data;
    const brass = Math.floor(amount * 0.85);
    run.resources.data = 0;
    run.resources.brass += brass;
    run.stats.dataSold += amount;
    addLog(run, `Sold ${amount} survey data to the chart house for ${brass} brass.`, 'brass');
  } else {
    return { ok: false, message: 'Unknown service.' };
  }
  clampResources(run);
  notify(run, 'Port service complete', 'verdigris');
  refreshProgression(run);
  return { ok: true, message: 'Port service complete.' };
}

export function dockAt(run, site) {
  run.stats.dockCount += 1;
  run.stats.docksBySite[site.id] = (run.stats.docksBySite[site.id] || 0) + 1;
  if (site.port) run.stats.portsVisited[site.id] = true;
  addLog(run, `Docked at ${site.name}. ${site.port ? 'Lines, lamps and ledgers come alive around the Purnama.' : 'The crew anchors long enough to compare notes.'}`, 'ivory');
  if (site.id === 'karang-luma') {
    run.stats.homeReturns += 1;
    if (run.stats.scans >= WORLD.campaignTarget && !run.outcome) {
      completeCampaign(run);
    }
  }
  refreshProgression(run);
}

export function completeCampaign(run) {
  if (run.day < 50) run.stats.fastVictory = 1;
  refreshProgression(run);
  run.mode = 'outcome';
  run.overlay = null;
  run.outcome = {
    victory: true,
    title: 'The Saujana Returns',
    subtitle: `${run.stats.scans} wonders charted in ${Math.floor(run.day)} days`,
    body: `Karang Luma raises every lantern as the Purnama crosses home water. Your charts bind ${Object.keys(run.stats.sectorsVisited).length} sectors into one navigable portrait; the survey house reads the log aloud until dawn.`,
  };
  addLog(run, 'CAMPAIGN COMPLETE — the Purnama returns with enough charts to redraw the Nusa Kala.', 'complete');
}

export function failCampaign(run, reason) {
  if (run.outcome) return;
  run.mode = 'outcome';
  run.overlay = null;
  run.endingReason = reason;
  const details = {
    hull: ['Hull Lost in the Dark', 'The last repair foam blooms silver, then goes still. Rescue lamps find the crew, but the expedition chart is incomplete.'],
    stores: ['Stores Exhausted', 'The galley tins echo. Karang Luma orders the Purnama home under emergency tow before the crew weakens further.'],
    time: ['The Season Closes', 'Day 64 passes and the monsoon window shuts. The uncharted routes remain bright, tantalizing blanks.'],
    fuel: ['Adrift Beyond the Beacons', 'Without fuel or rescue brass, the kiteship becomes another patient shadow waiting for a tow.'],
  }[reason] || ['Expedition Ended', 'The expedition ends before the portrait is complete.'];
  run.outcome = {
    victory: false,
    title: details[0],
    subtitle: `${run.stats.scans} wonders charted · ${run.completedSorties.length} sorties complete`,
    body: details[1],
  };
}

export function checkExpeditionFailure(run) {
  if (run.mode !== 'playing' || run.outcome) return;
  if (run.resources.hull <= 0) failCampaign(run, 'hull');
  else if (run.resources.stores <= 0) failCampaign(run, 'stores');
  else if (run.day >= WORLD.deadlineDay) failCampaign(run, 'time');
}
