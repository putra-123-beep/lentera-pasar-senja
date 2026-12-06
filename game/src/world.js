// The world: one state object for the whole game, and the only place that moves Sari,
// opens dialogue or changes scene. Clicks arrive here, Sari walks to where she was
// sent, and the action runs only when she arrives — walking and using answer at once.
import {
  ARRIVE_DIST,
  GROUND_Y,
  INV_H,
  INV_Y,
  SCENE_H,
  STREET_HOTSPOTS,
  WALK_SPEED,
  WORKSHOP_HOTSPOTS,
} from './config.js';
import { interactHotspot, useItemOn } from './puzzles.js';

const SLOT_X = 96;
const SLOT_Y = INV_Y + 6;
const SLOT_W = 64;
const SLOT_H = 44;
const SLOT_GAP = 8;

function freshFlags() {
  return {
    metDarno: false,
    keyFound: false,
    chestOpen: false,
    oilGot: false,
    catKnown: false,
    catFound: false,
    flintGot: false,
    lanternOiled: false,
    lanternLit: false,
    won: false,
  };
}

function freshState() {
  return {
    scene: 'street',
    screen: 'title',
    time: 0,
    // Sari starts on the open stretch between the sate cart and the Grand Lantern,
    // so the title screen never hides her behind a stall.
    sari: { x: 720, dir: 1, walking: false, targetX: null, phase: 0 },
    inventory: [],
    selected: null,
    flags: freshFlags(),
    dialogue: null,
    pending: null,
    hover: null,
    mouse: { x: 640, y: 200 },
    muted: false,
    shotHighlight: null,
    stepClock: 0,
  };
}

export function createWorld() {
  const state = freshState();

  function say(lines) {
    if (!lines || lines.length === 0) {
      state.dialogue = null;
      return;
    }
    const [first, ...rest] = lines;
    state.dialogue = { speaker: first.speaker, text: first.text, queue: rest };
  }

  function advanceDialogue() {
    if (!state.dialogue) return;
    if (state.dialogue.queue.length > 0) {
      const next = state.dialogue.queue[0];
      state.dialogue = { speaker: next.speaker, text: next.text, queue: state.dialogue.queue.slice(1) };
    } else {
      state.dialogue = null;
      if (state.flags.won) state.screen = 'won';
    }
  }

  function reset() {
    const kept = state;
    Object.assign(kept, freshState());
  }

  function startGame() {
    state.screen = 'play';
    say([{ speaker: 'Sari', text: 'The Grand Lantern is dark, and midnight is coming. I have to light it — for Pasar Senja.' }]);
  }

  function restart() {
    reset();
    state.screen = 'play';
    say([{ speaker: 'Sari', text: 'The Grand Lantern is dark, and midnight is coming. I have to light it — for Pasar Senja.' }]);
  }

  function hotspots() {
    return state.scene === 'street' ? STREET_HOTSPOTS : WORKSHOP_HOTSPOTS;
  }

  function hotspotAt(x, y) {
    for (const spot of hotspots()) {
      if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
    }
    return null;
  }

  function inventoryIndexAt(x, y) {
    if (y < SLOT_Y || y > SLOT_Y + SLOT_H) return -1;
    for (let i = 0; i < state.inventory.length; i += 1) {
      const sx = SLOT_X + i * (SLOT_W + SLOT_GAP);
      if (x >= sx && x <= sx + SLOT_W) return i;
    }
    return -1;
  }

  function walkTo(x) {
    state.sari.targetX = Math.max(40, Math.min(1240, x));
    state.sari.walking = true;
  }

  function sendToHotspot(spot, action) {
    state.pending = action;
    walkTo(spot.walkX);
    state.sari.dir = spot.walkX >= state.sari.x ? 1 : -1;
  }

  function runPending(sounds) {
    const pending = state.pending;
    state.pending = null;
    if (!pending) return;
    const result = pending.kind === 'use'
      ? useItemOn(state, pending.itemId, pending.hotspotId)
      : interactHotspot(state, pending.hotspotId);
    if (pending.kind === 'use') state.selected = null;
    if (result.sound) sounds.push(result.sound);
    if (result.win) sounds.push('win');
    if (result.effect) {
      state.scene = result.effect.scene;
      state.sari.x = result.effect.sariX;
      state.sari.targetX = null;
      state.sari.walking = false;
    }
    say(result.lines);
  }

  /** One click, in canvas pixels. Returns the sounds the click itself should make. */
  function clickAt(x, y) {
    const sounds = [];
    if (state.screen === 'title') {
      startGame();
      return ['click'];
    }
    if (state.screen === 'won') {
      restart();
      return ['click'];
    }
    const slot = inventoryIndexAt(x, y);
    if (slot !== -1) {
      const id = state.inventory[slot];
      state.selected = state.selected === id ? null : id;
      return ['click'];
    }
    if (state.dialogue) {
      advanceDialogue();
      return ['click'];
    }
    const spot = hotspotAt(x, y);
    if (spot) {
      if (state.selected) sendToHotspot(spot, { kind: 'use', hotspotId: spot.id, itemId: state.selected });
      else sendToHotspot(spot, { kind: 'interact', hotspotId: spot.id });
      return ['click'];
    }
    if (y < SCENE_H) {
      state.pending = null;
      walkTo(x);
      state.sari.dir = x >= state.sari.x ? 1 : -1;
      return [];
    }
    return sounds;
  }

  /** Where the pointer is, for the tooltip and the cursor: a hotspot, a satchel item, or nothing. */
  function hoverAt(x, y) {
    state.mouse = { x, y };
    const slot = inventoryIndexAt(x, y);
    if (slot !== -1) {
      const id = state.inventory[slot];
      state.hover = { kind: 'item', label: itemLabel(id), x, y };
      return;
    }
    const spot = hotspotAt(x, y);
    if (spot) {
      let label = `${spot.verb} ${spot.label}`;
      if (state.selected) label = `Use ${itemName(state.selected)} on ${spot.label}`;
      state.hover = { kind: 'hotspot', id: spot.id, label, x, y };
      return;
    }
    state.hover = null;
  }

  function itemName(id) {
    return id === 'key' ? 'the Brass Key' : id === 'oil' ? 'the Lantern Oil' : 'the Flint Striker';
  }

  function itemLabel(id) {
    return id === 'key' ? 'Brass Key — the workshop key' : id === 'oil' ? 'Lantern Oil — for the Grand Lantern' : 'Flint Striker — for a spark';
  }

  /**
   * Advance the world one fixed step. Returns the sounds this step should make:
   * footsteps while Sari walks, and the action's sound when she arrives.
   */
  function step(dt) {
    const sounds = [];
    state.time += dt;
    const sari = state.sari;
    if (sari.walking && sari.targetX !== null) {
      const dx = sari.targetX - sari.x;
      const stepLen = WALK_SPEED * dt;
      sari.phase += dt * 9;
      state.stepClock += dt;
      if (state.stepClock >= 0.3) {
        state.stepClock = 0;
        sounds.push('footstep');
      }
      if (Math.abs(dx) <= Math.max(stepLen, ARRIVE_DIST)) {
        sari.x = sari.targetX;
        sari.walking = false;
        sari.targetX = null;
        runPending(sounds);
      } else {
        sari.x += Math.sign(dx) * stepLen;
        sari.dir = Math.sign(dx);
      }
    }
    return sounds;
  }

  return {
    state,
    reset,
    startGame,
    restart,
    say,
    advanceDialogue,
    clickAt,
    hoverAt,
    step,
    hotspots,
    slotRect(index) {
      return { x: SLOT_X + index * (SLOT_W + SLOT_GAP), y: SLOT_Y, w: SLOT_W, h: SLOT_H };
    },
  };
}
