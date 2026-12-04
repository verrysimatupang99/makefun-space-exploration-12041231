import { sectors, sites } from './data/catalog.js';
import { distanceXY } from './utils.js';

export const siteById = new Map(sites.map((site) => [site.id, site]));
export const sectorById = new Map(sectors.map((sector) => [sector.id, sector]));

export function getSite(id) {
  return siteById.get(id);
}

export function getSector(id) {
  return sectorById.get(id);
}

export function sectorAt(x, y) {
  let best = sectors[0];
  let bestScore = Infinity;
  for (const sector of sectors) {
    const d = distanceXY(x, y, sector.x, sector.y) / Math.max(1, sector.radius);
    if (d < bestScore) {
      best = sector;
      bestScore = d;
    }
  }
  return best;
}

export function isSiteVisible(run, site) {
  if (run.knownSites[site.id]) return true;
  if (!site.hidden) return true;
  return Boolean(run.revealedSites[site.id]);
}

export function isSiteCharted(run, site) {
  return Boolean(run.discovered[site.id]);
}

export function nearestSite(run, x, y, options = {}) {
  let best = null;
  let bestDistance = Infinity;
  for (const site of sites) {
    if (options.onlyVisible && !isSiteVisible(run, site)) continue;
    if (options.onlyPorts && !site.port) continue;
    const d = distanceXY(x, y, site.x, site.y) - site.radius;
    if (d < bestDistance) {
      best = site;
      bestDistance = d;
    }
  }
  return best ? { site: best, distance: Math.max(0, bestDistance) } : null;
}

export function sitesWithin(run, x, y, radius, options = {}) {
  const found = [];
  for (const site of sites) {
    if (options.onlyVisible && !isSiteVisible(run, site)) continue;
    if (options.skipCharted && isSiteCharted(run, site)) continue;
    const d = distanceXY(x, y, site.x, site.y) - site.radius;
    if (d <= radius) found.push({ site, distance: Math.max(0, d) });
  }
  found.sort((a, b) => a.distance - b.distance);
  return found;
}

export function chooseScanTarget(run, x, y, range) {
  const candidates = sitesWithin(run, x, y, range, { onlyVisible: true, skipCharted: true });
  return candidates[0] || null;
}

export function sitesBySector() {
  const grouped = new Map();
  for (const site of sites) {
    if (!grouped.has(site.sector)) grouped.set(site.sector, []);
    grouped.get(site.sector).push(site);
  }
  return grouped;
}
