// The puzzle chain of Pasar Senja, as pure rules over the world state: what happens when
// Sari reaches a hotspot, and what happens when she uses a satchel item on one. The
// story decides the chain, not brute-force combining: the key sleeps under the mat, the
// oil waits in the chest, the cat hides behind the batik stall, and only oil first and
// then a spark can wake the Grand Lantern.
import { ITEM_FLINT, ITEM_KEY, ITEM_OIL } from './config.js';
import { LINES, darnoLines } from './dialogue.js';

function hasItem(state, id) {
  return state.inventory.includes(id);
}

function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

function takeItem(state, id) {
  state.inventory = state.inventory.filter((held) => held !== id);
}

/**
 * Sari arrives at a hotspot with empty hands. Returns the lines to speak, the sound to
 * play and, for doors, the scene to step into. Mutates flags and the satchel.
 */
export function interactHotspot(state, id) {
  const flags = state.flags;
  switch (id) {
    case 'lantern':
      if (flags.lanternLit) return { lines: [LINES.lanternLit], sound: null, effect: null };
      if (flags.lanternOiled) return { lines: [LINES.lanternOiled], sound: null, effect: null };
      return { lines: [LINES.lanternDark], sound: null, effect: null };
    case 'tea': {
      const lines = darnoLines(state);
      if (state.flags.oilGot && !state.flags.catKnown) state.flags.catKnown = true;
      state.flags.metDarno = true;
      return { lines, sound: null, effect: null };
    }
    case 'workshop':
      return { lines: [LINES.workshopDoor], sound: null, effect: { scene: 'workshop', sariX: 140 } };
    case 'cart':
      if (flags.catKnown && !flags.catFound) {
        flags.catFound = true;
        flags.flintGot = true;
        giveItem(state, ITEM_FLINT);
        return { lines: [LINES.catFound, LINES.catFoundDarno], sound: 'meow', effect: null };
      }
      return { lines: [LINES.catNotKnown], sound: null, effect: null };
    // Flavour examines: dialogue only, no flags, no satchel change.
    case 'batik':
      return { lines: [LINES.batik], sound: null, effect: null };
    case 'sate':
      return { lines: [LINES.sate], sound: null, effect: null };
    case 'gamelan':
      return { lines: [LINES.gamelan], sound: null, effect: null };
    case 'mat':
      if (!flags.keyFound) {
        flags.keyFound = true;
        giveItem(state, ITEM_KEY);
        return { lines: [LINES.matFirst], sound: 'pickup', effect: null };
      }
      return { lines: [LINES.matAgain], sound: null, effect: null };
    case 'chest':
      if (flags.chestOpen) return { lines: [LINES.chestEmpty], sound: null, effect: null };
      if (hasItem(state, ITEM_KEY)) {
        takeItem(state, ITEM_KEY);
        flags.chestOpen = true;
        flags.oilGot = true;
        giveItem(state, ITEM_OIL);
        return { lines: [LINES.chestOpen], sound: 'unlock', effect: null };
      }
      if (!flags.keyFound) return { lines: [LINES.chestLockedHint], sound: 'denied', effect: null };
      return { lines: [LINES.chestLocked], sound: 'denied', effect: null };
    case 'bench':
      return { lines: [LINES.bench], sound: null, effect: null };
    case 'exit':
      return { lines: [], sound: null, effect: { scene: 'street', sariX: 1120 } };
    default:
      return { lines: [LINES.noUse], sound: null, effect: null };
  }
}

/**
 * Sari arrives at a hotspot holding a satchel item. Returns the same shape as
 * interactHotspot; `win` is true only when the Grand Lantern wakes.
 */
export function useItemOn(state, itemId, hotspotId) {
  const flags = state.flags;
  if (hotspotId === 'lantern' && itemId === ITEM_OIL) {
    if (flags.lanternLit) return { lines: [LINES.lanternLit], sound: null, effect: null, win: false };
    if (flags.lanternOiled) return { lines: [LINES.lanternOiled], sound: null, effect: null, win: false };
    takeItem(state, ITEM_OIL);
    flags.lanternOiled = true;
    return { lines: [LINES.oilUsed], sound: 'pour', effect: null, win: false };
  }
  if (hotspotId === 'lantern' && itemId === ITEM_FLINT) {
    if (flags.lanternLit) return { lines: [LINES.lanternLit], sound: null, effect: null, win: false };
    if (!flags.lanternOiled) return { lines: [LINES.lanternNeedsOil], sound: 'denied', effect: null, win: false };
    flags.lanternLit = true;
    flags.won = true;
    return { lines: [LINES.flintUsed, LINES.ending], sound: 'ignite', effect: null, win: true };
  }
  if (hotspotId === 'lantern' && itemId === ITEM_KEY) {
    return { lines: [LINES.keyOnLantern], sound: 'denied', effect: null, win: false };
  }
  if (hotspotId === 'chest' && itemId === ITEM_KEY) {
    return interactHotspot(state, 'chest');
  }
  return { lines: [LINES.noUse], sound: 'denied', effect: null, win: false };
}
