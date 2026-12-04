import { clearSavedRun, saveRun } from './state.js';
import {
  acceptSortie,
  buyUpgrade,
  dockAt,
  performPortService,
  takeSample,
} from './progression.js';
import { getSite, nearestSite } from './world.js';

function result(ok = true, extra = {}) {
  return { ok, ...extra };
}

export function performUiAction(run, action) {
  if (!action) return result(false);
  switch (action.type) {
    case 'start':
      run.mode = 'playing';
      run.overlay = null;
      return result(true, { sound: 'open' });
    case 'new-run':
      clearSavedRun();
      return result(true, { reset: true, sound: 'open' });
    case 'open-overlay':
      run.overlay = action.overlay;
      return result(true, { sound: 'open' });
    case 'chart-target': {
      const site = getSite(action.site);
      if (!site) return result(false);
      run.ship.target = { x: site.x, y: site.y };
      run.stats.autohelms += 1;
      run.overlay = null;
      run.interaction = null;
      return result(true, { sound: 'open' });
    }
    case 'close-overlay':
      run.overlay = null;
      run.interaction = null;
      return result(true, { sound: 'click' });
    case 'open-site': {
      const site = getSite(action.site);
      if (!site) return result(false);
      run.interaction = site.id;
      run.overlay = 'site';
      if (site.port) dockAt(run, site);
      return result(true, { sound: 'open' });
    }
    case 'take-sample': {
      const site = getSite(action.site);
      if (!site) return result(false);
      return result(takeSample(run, site), { sound: 'discovery' });
    }
    case 'port-service':
      return result(performPortService(run, action.service).ok, { sound: 'click' });
    case 'buy-upgrade':
      return result(buyUpgrade(run, action.upgrade).ok, { sound: 'complete' });
    case 'accept-sortie':
      return result(acceptSortie(run, action.sortie).ok, { sound: 'open' });
    case 'toggle-sound':
      run.ui.sound = !run.ui.sound;
      return result(true, { sound: 'click' });
    case 'restart':
      clearSavedRun();
      return result(true, { reset: true, sound: 'open' });
    case 'save-quit':
      saveRun(run);
      run.mode = 'title';
      run.overlay = null;
      return result(true, { sound: 'click' });
    default:
      return result(false);
  }
}

export function openNearestSite(run) {
  const near = nearestSite(run, run.ship.x, run.ship.y, { onlyVisible: true });
  if (!near || near.distance > 92) return false;
  run.interaction = near.site.id;
  run.overlay = 'site';
  if (near.site.port) dockAt(run, near.site);
  return true;
}
