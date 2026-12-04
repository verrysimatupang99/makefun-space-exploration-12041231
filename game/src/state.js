import { ECONOMY, SAVE_KEY } from './config.js';
import { sites } from './data/catalog.js';

function initialKnowledge() {
  const known = {};
  const revealed = {};
  for (const site of sites) {
    if (site.known) known[site.id] = true;
    if (!site.hidden) revealed[site.id] = true;
  }
  return { known, revealed };
}

export function createNewRun() {
  const { known, revealed } = initialKnowledge();
  return {
    version: 1,
    mode: 'title',
    overlay: null,
    outcome: null,
    seed: 884209,
    day: 1,
    resources: {
      fuel: ECONOMY.startingFuel,
      hull: ECONOMY.hullCap,
      stores: ECONOMY.startingStores,
      brass: ECONOMY.startingBrass,
      data: 0,
    },
    ship: {
      x: 620,
      y: 1650,
      vx: 0,
      vy: 0,
      heading: -0.25,
      target: null,
      burn: 0,
      lastSector: 'pelita',
    },
    camera: { x: 620, y: 1650, zoom: 1 },
    knownSites: known,
    revealedSites: revealed,
    discovered: {},
    scanProgress: {},
    samples: {},
    acceptedSorties: ['lampu'],
    completedSorties: [],
    upgrades: [],
    feats: [],
    featLog: {},
    log: [
      {
        day: 1,
        tone: 'brass',
        text: 'Karang Luma releases the kiteship Purnama. Chart 18 wonders and return before Day 64.',
      },
      {
        day: 1,
        tone: 'verdigris',
        text: 'First Lanterns is active: chart any 2 wonders, then come home.',
      },
    ],
    stats: {
      scans: 0,
      scansByTag: {},
      scansBySector: {},
      sitesScanned: {},
      hiddenScans: 0,
      distance: 0,
      thrustTime: 0,
      longestBurn: 0,
      scanTime: 0,
      autohelms: 0,
      dockCount: 0,
      docksBySite: {},
      portsVisited: {},
      sectorsVisited: { pelita: true },
      homeReturns: 0,
      upgradesBought: 0,
      sortiesCompleted: 0,
      brassEarned: 0,
      dataEarned: 0,
      dataSold: 0,
      lowFuelScans: 0,
      closeHullScans: 0,
      stormScans: 0,
      deepReveals: 0,
      logEntries: 2,
      samplesTaken: 0,
      storesFilled: 0,
      rescues: 0,
      collisions: 0,
      fastVictory: 0,
    },
    scanning: { active: false, siteId: null, amount: 0, pulse: 0 },
    interaction: null,
    notifications: [],
    effects: [],
    weather: [],
    ui: { hint: '', selectedSite: null, sound: true, chartFocus: null },
    rescueUsed: false,
    endingReason: null,
  };
}

export function saveRun(run) {
  try {
    if (run.mode === 'title') return;
    const copy = { ...run, overlay: null, interaction: null, notifications: [], effects: [], scanning: { active: false, siteId: null, amount: 0, pulse: 0 } };
    localStorage.setItem(SAVE_KEY, JSON.stringify(copy));
  } catch {
    // A private browsing mode should never make the game unplayable.
  }
}

export function loadRun() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1 || !parsed.ship || !parsed.resources) return null;
    return { ...createNewRun(), ...parsed, mode: 'playing', overlay: null, notifications: [], effects: [] };
  } catch {
    return null;
  }
}

export function clearSavedRun() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore storage refusal.
  }
}
