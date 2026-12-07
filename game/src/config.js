// The Last Light of Gull Rock — shared constants.
// A point-and-click mystery: one storm night, one dark lighthouse, one
// ship that will strike the rocks at dawn unless the lamp burns again.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const HUD_H = 64;
export const INV_H = 96;
export const SCENE_TOP = HUD_H;
export const SCENE_BOTTOM = VIEW_H - INV_H;

// Twelve real minutes of storm night. The ship *Merryweather* reaches the
// rocks when the clock runs out, so the timer is the lose condition.
export const NIGHT_SECONDS = 720;
export const BEST_KEY = 'gull-rock-best-score-v1';

// The Hint button in the HUD top bar (shared with the renderer and the
// click handling, so the drawn button and the hit area never drift apart).
export const HINT_BUTTON = { x: 1150, y: 14, w: 110, h: 36 };

// The seven tasks the HUD counts. Sub-steps of the final lamp (wick, oil,
// clean lens) are a checklist on the lamp itself, not separate tasks.
export const TASKS = [
  'boat', // lift the rowboat with driftwood, find the brass key
  'door', // unlock the lighthouse door
  'cat', // feed the keeper's cat, reach the toolbox
  'lantern', // fill and light the hand lantern
  'drawer', // crack the logbook code, take the spare wick
  'crank', // free the jammed lamp crank with the wrench
  'lamp', // light the great lamp and save the ship
];

export const CLUES = [
  'logbook', // the keeper's logbook: drawer code 214
  'tide', // tide chart: the Merryweather grounds at dawn
  'portrait', // portrait of Keeper Bram: "never force the crank"
  'notice', // notice board: storm warning, lamp out since dusk
  'lamp-log', // lamp-room log: the wick burned through
];

export const FEATS = [
  { id: 'boat', name: 'Boat Lifter', text: 'Levered the rowboat and found the brass key.' },
  { id: 'lantern', name: 'First Light', text: 'Lit the hand lantern against the dark.' },
  { id: 'cat', name: "Cat's Friend", text: 'Shared a fish with Marlow the lighthouse cat.' },
  { id: 'code', name: 'Codebreaker', text: 'Opened the drawer with the logbook code.' },
  { id: 'lens', name: 'Lens Polisher', text: 'Polished the great lens clear.' },
  { id: 'keeper', name: 'Keeper of Gull Rock', text: 'Lit the great lamp and saved the Merryweather.' },
];

export const SCENES = ['shore', 'entry', 'stairs', 'cellar', 'lamp'];

export const SCENE_NAMES = {
  shore: 'The Shore — Gull Rock',
  entry: 'The Lighthouse Door',
  stairs: 'The Spiral Stair',
  cellar: 'The Oil Cellar',
  lamp: 'The Lamp Room',
};

export const ITEM_DEFS = {
  driftwood: { name: 'Driftwood', desc: 'A stout, salt-worn spar. Strong enough to lever with.' },
  'brass-key': { name: 'Brass Key', desc: 'Heavy, green with verdigris. Fits the lighthouse door.' },
  fish: { name: 'Dried Fish', desc: 'From the crate. Somebody\'s supper — or a cat\'s.' },
  lantern: { name: 'Hand Lantern', desc: 'Empty and cold. It needs oil, then a match.' },
  'oil-can': { name: 'Oil Can', desc: 'A dented can. Fill it at the oil drum.' },
  matches: { name: 'Matches', desc: 'A waxed tin of matches, still dry. Just.' },
  rag: { name: 'Oiled Rag', desc: 'For polishing glass. Smells of paraffin and patience.' },
  wrench: { name: 'Wrench', desc: 'Keeper Bram\'s wrench. Fits the crank bolt exactly.' },
  'spare-wick': { name: 'Spare Wick', desc: 'A fresh cotton wick, coiled neat in paper.' },
};
