import { sites } from './data/catalog.js';
import { getSite } from './world.js';
import { addLog, completeCampaign, discoverSite, dockAt } from './progression.js';

function primeDiscovery(run, id) {
  const site = getSite(id);
  if (!site) return;
  run.revealedSites[id] = true;
  run.knownSites[id] = true;
  if (!run.discovered[id]) discoverSite(run, site);
}

function chartMany(run, ids) {
  for (const id of ids) primeDiscovery(run, id);
  run.effects = [];
  run.notifications = [];
}

function conciseLogs(run, entries) {
  for (const [tone, text] of entries.reverse()) addLog(run, text, tone);
}

function sprayParticles(run, cx, cy, color, count, spread) {
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2;
    const radius = 25 + (i % 7) * spread * 0.09;
    run.effects.push({
      type: i % 3 === 0 ? 'burst' : 'scan-mote',
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
      vx: Math.cos(angle) * 18,
      vy: Math.sin(angle) * 18,
      color,
      age: (i % 5) * 0.05,
      ttl: 1.6,
      size: 2.5 + (i % 4),
    });
  }
}

function prepareCover(run) {
  chartMany(run, ['karang-luma', 'padi-ring', 'bulan-berbisik', 'terumbu-cahaya', 'sumur-kaca', 'beringin-ark', 'genta-batu']);
  for (const id of ['selat-relay', 'danau-terbalik', 'paus-erang', 'lumut-emas', 'awan-berasap']) {
    run.revealedSites[id] = true;
    run.knownSites[id] = true;
  }
  run.mode = 'playing';
  run.overlay = null;
  run.day = 18.4;
  run.resources.fuel = 67;
  run.resources.hull = 86;
  run.resources.stores = 16;
  run.resources.brass = 238;
  run.resources.data = 91;
  run.upgrades = ['bamboo-tanks', 'gamelan-resonator', 'tideweaver-sail'];
  run.stats.upgradesBought = 3;
  run.acceptedSorties = ['lampu', 'sunyi-census', 'storm-kelp'];
  run.ship.x = 1995;
  run.ship.y = 1970;
  run.ship.vx = 54;
  run.ship.vy = -23;
  run.ship.heading = -0.38;
  run.ship.burn = 1.1;
  run.ship.target = { x: 2070, y: 1870 };
  run.camera.x = 1995;
  run.camera.y = 1970;
  run.scanning = { active: true, siteId: 'danau-terbalik', targetId: 'danau-terbalik', amount: 0.72, pulse: 0.54, range: 307 };
  run.scanProgress['danau-terbalik'] = 0.72;
  conciseLogs(run, [
    ['discovery', 'CHARTED Genta Batu — the bell silences form a tide-table; +34 data, +14 brass.'],
    ['mangosteen', 'Paus Erang is now inked east of the strait: a living whalefall, rich but dangerous.'],
    ['verdigris', 'Wide scan answers Danau Terbalik at 72%; inverted water is bending the needle.'],
    ['brass', 'Storm-Kelp Petition accepted: Rimba Badai thunder may open a safer caravan lane.'],
  ]);
  sprayParticles(run, 2070, 1870, '#6bc1c7', 30, 150);
  run.effects.push({ type: 'discovery', x: 2070, y: 1870, color: '#6bc1c7', age: 0.35, ttl: 2.8 });
  run.notifications.push({ text: 'Close survey: Danau Terbalik 72%', tone: 'discovery', ttl: 5, age: 0.4 });
}

function prepareChart(run) {
  chartMany(run, [
    'karang-luma', 'padi-ring', 'bulan-berbisik', 'terumbu-cahaya', 'sumur-kaca', 'beringin-ark', 'lumut-emas', 'kapal-seroja',
    'selat-relay', 'danau-terbalik', 'genta-batu', 'rimba-core', 'suluh-pala',
  ]);
  for (const site of sites) {
    if (!site.hidden) run.knownSites[site.id] = true;
  }
  for (const id of ['paus-erang', 'awan-berasap', 'tirta-kencana', 'bayang-sutra', 'kala-malam']) {
    run.revealedSites[id] = true;
    run.knownSites[id] = true;
  }
  dockAt(run, getSite('karang-luma'));
  run.mode = 'playing';
  run.overlay = 'chart';
  run.day = 31.7;
  run.resources.fuel = 74;
  run.resources.hull = 91;
  run.resources.stores = 19;
  run.resources.brass = 414;
  run.resources.data = 132;
  run.upgrades = ['bamboo-tanks', 'pinisi-injectors', 'gamelan-resonator', 'star-chart-loom'];
  run.stats.upgradesBought = 4;
  run.acceptedSorties = ['sunyi-census', 'storm-kelp', 'pualam-glass'];
  run.ship.x = 2580;
  run.ship.y = 1450;
  run.camera.x = 2580;
  run.camera.y = 1450;
  run.stats.sectorsVisited = { pelita: true, bakau: true, selat: true, rimba: true };
  run.stats.distance = 21480;
  run.effects = [];
  run.notifications = [];
}

function prepareDiscovery(run) {
  chartMany(run, [
    'karang-luma', 'padi-ring', 'bulan-berbisik', 'terumbu-cahaya', 'sumur-kaca', 'beringin-ark', 'kapal-seroja', 'selat-relay', 'genta-batu', 'danau-terbalik',
  ]);
  run.mode = 'playing';
  run.overlay = 'site';
  run.interaction = 'danau-terbalik';
  run.day = 24.2;
  run.resources.fuel = 58;
  run.resources.hull = 78;
  run.resources.stores = 13;
  run.resources.brass = 306;
  run.resources.data = 154;
  run.upgrades = ['bamboo-tanks', 'gamelan-resonator'];
  run.stats.upgradesBought = 2;
  run.acceptedSorties = ['sunyi-census', 'lampu'];
  run.ship.x = 2035;
  run.ship.y = 1905;
  run.camera.x = 2035;
  run.camera.y = 1905;
  conciseLogs(run, [
    ['discovery', 'CHARTED Danau Terbalik — inverted water points toward mass instead of away from it.'],
    ['mangosteen', 'Bayang Sutra has surfaced from rumor; the marble sea hides a silk-dark monument.'],
    ['dim', 'The crew anchors in silence while rain falls upward beyond the glass.'],
  ]);
  run.effects = [];
  sprayParticles(run, 2070, 1870, '#77619a', 22, 120);
  run.notifications.push({ text: 'Discovery landed: Danau Terbalik', tone: 'discovery', ttl: 5, age: 0.2 });
}

function prepareOutcome(run) {
  const ids = [
    'karang-luma', 'padi-ring', 'bulan-berbisik', 'terumbu-cahaya', 'sumur-kaca', 'beringin-ark', 'lumut-emas', 'kapal-seroja', 'selat-relay',
    'danau-terbalik', 'genta-batu', 'paus-erang', 'rimba-core', 'anak-tambora', 'suluh-pala', 'awan-berasap', 'kerang-aman', 'tirta-kencana',
  ];
  chartMany(run, ids);
  run.day = 43.8;
  run.resources.fuel = 41;
  run.resources.hull = 74;
  run.resources.stores = 9;
  run.resources.brass = 522;
  run.resources.data = 68;
  run.upgrades = ['bamboo-tanks', 'pinisi-injectors', 'mangrove-plating', 'gamelan-resonator', 'star-chart-loom'];
  run.stats.upgradesBought = 5;
  run.completedSorties = ['lampu', 'padi-tide', 'sunyi-census', 'storm-kelp'];
  run.stats.sortiesCompleted = 4;
  run.ship.x = 620;
  run.ship.y = 1650;
  run.camera.x = 620;
  run.camera.y = 1650;
  run.stats.sectorsVisited = { pelita: true, bakau: true, selat: true, rimba: true, pualam: true };
  run.stats.distance = 34820;
  completeCampaign(run);
  run.effects = [];
  run.notifications = [];
}

export function prepareShotState(run, shot) {
  if (shot === 'cover') prepareCover(run);
  else if (shot === 'chart') prepareChart(run);
  else if (shot === 'discovery') prepareDiscovery(run);
  else if (shot === 'outcome') prepareOutcome(run);
  return run;
}
