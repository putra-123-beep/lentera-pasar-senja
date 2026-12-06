// One place for every number the game agrees on: the canvas size, the layout bands
// (scene, dialogue bar, inventory strip), the walk speed and the hotspot rectangles
// of both scenes. Nothing here draws or decides; it only names the measurements.
export const W = 1280;
export const H = 480;
export const STEP = 1 / 60;

/** The painted scene occupies the top band; the dialogue bar and satchel sit below it. */
export const SCENE_H = 352;
export const DIALOG_Y = 356;
export const DIALOG_H = 60;
export const INV_Y = 420;
export const INV_H = 56;
export const GROUND_Y = 330;

/** How fast Sari walks, in pixels per second, and how close counts as arrived. */
export const WALK_SPEED = 210;
export const ARRIVE_DIST = 6;

/** Dusk palette: indigo sky, warm lantern orange, teal stall cloth. */
export const PALETTE = {
  skyTop: '#241a4d',
  skyMid: '#4a2a6e',
  skyLow: '#b34a2e',
  horizon: '#e8803a',
  ground: '#3a2a33',
  groundEdge: '#54383a',
  wood: '#6b4a2f',
  woodDark: '#4a3220',
  teal: '#1f7a72',
  tealDark: '#155e57',
  cream: '#f7e8c8',
  gold: '#f5b942',
  goldBright: '#ffd97a',
  red: '#c0392b',
  redDeep: '#8e2418',
  ink: '#17102a',
  dialogBg: '#1d1433',
  dialogEdge: '#f5b942',
};

/** Item ids, in the order they can enter the satchel. */
export const ITEM_KEY = 'key';
export const ITEM_OIL = 'oil';
export const ITEM_FLINT = 'flint';

export const ITEMS = {
  [ITEM_KEY]: { id: ITEM_KEY, name: 'Brass Key', hint: 'A small brass key, warm from the mat.' },
  [ITEM_OIL]: { id: ITEM_OIL, name: 'Lantern Oil', hint: 'A tin of lantern oil, still full.' },
  [ITEM_FLINT]: { id: ITEM_FLINT, name: 'Flint Striker', hint: 'A flint striker. It has lit a thousand lanterns.' },
};

/**
 * Hotspots of the street scene. Each names where it lives on the canvas, the verb the
 * tooltip shows, and the x Sari walks to before the action runs.
 */
export const STREET_HOTSPOTS = [
  { id: 'lantern', label: 'the Grand Lantern', verb: 'Examine', x: 745, y: 42, w: 190, h: 226, walkX: 800 },
  { id: 'tea', label: 'Pak Darno', verb: 'Talk to', x: 55, y: 138, w: 285, h: 200, walkX: 300 },
  { id: 'workshop', label: 'the lantern workshop', verb: 'Enter', x: 1072, y: 158, w: 165, h: 180, walkX: 1120 },
  { id: 'cart', label: 'the batik stall', verb: 'Look behind', x: 400, y: 250, w: 150, h: 92, walkX: 470 },
  // Flavour examines: pure dialogue, no flags — the market answers back.
  { id: 'batik', label: 'the folded batik', verb: 'Examine', x: 404, y: 196, w: 146, h: 54, walkX: 470 },
  { id: 'sate', label: 'the sate cart', verb: 'Examine', x: 578, y: 212, w: 118, h: 50, walkX: 637 },
  { id: 'gamelan', label: 'the gamelan', verb: 'Listen to', x: 966, y: 260, w: 94, h: 72, walkX: 1013 },
];

/** Hotspots of the workshop interior. */
export const WORKSHOP_HOTSPOTS = [
  { id: 'mat', label: 'the woven mat', verb: 'Lift', x: 690, y: 316, w: 220, h: 34, walkX: 800 },
  { id: 'chest', label: 'the locked chest', verb: 'Open', x: 685, y: 212, w: 215, h: 118, walkX: 790 },
  { id: 'bench', label: 'the workbench', verb: 'Examine', x: 285, y: 196, w: 225, h: 134, walkX: 395 },
  { id: 'exit', label: 'the street door', verb: 'Step out', x: 58, y: 138, w: 155, h: 198, walkX: 130 },
];
