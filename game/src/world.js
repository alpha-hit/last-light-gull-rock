// The Last Light of Gull Rock — the world: scenes, items, puzzles, log.
// DOM-free, so the same logic runs in the browser and in Node tests.
// Clicking is the whole verb set: click a thing to examine or take it,
// click an inventory item to pick it up, click a second thing to use it.

import {
  BEST_KEY,
  CLUES,
  FEATS,
  ITEM_DEFS,
  NIGHT_SECONDS,
  SCENE_NAMES,
  TASKS,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_PICKUP = 1;
export const EVENT_SOLVE = 2;
export const EVENT_ERROR = 4;
export const EVENT_MOVE = 8;
export const EVENT_EXAMINE = 16;
export const EVENT_WIN = 32;
export const EVENT_LOSE = 64;

function rect(x, y, w, h) {
  return { kind: 'rect', x, y, w, h };
}
function circle(cx, cy, r) {
  return { kind: 'circle', cx, cy, r };
}
function inside(shape, x, y) {
  if (shape.kind === 'rect') return x >= shape.x && x <= shape.x + shape.w && y >= shape.y && y <= shape.y + shape.h;
  const dx = x - shape.cx;
  const dy = y - shape.cy;
  return dx * dx + dy * dy <= shape.r * shape.r;
}

// Hotspots per scene. `when` hides a hotspot until its condition holds;
// `label` is the tooltip the player sees on hover.
function hotspotDefs(state) {
  const f = state.flags;
  const lit = f.lanternLit;
  switch (state.scene) {
    case 'shore':
      return [
        { id: 'brass-key', shape: circle(330, 505, 30), label: 'Brass Key', when: () => f.boatLifted && !state.inventory.includes('brass-key') },
        { id: 'boat', shape: rect(120, 430, 400, 130), label: 'Rowboat', when: () => true },
        { id: 'driftwood', shape: rect(610, 515, 210, 55), label: 'Driftwood', when: () => !state.inventory.includes('driftwood') },
        { id: 'crate', shape: rect(860, 440, 200, 120), label: 'Supply Crate', when: () => !state.inventory.includes('fish') },
        { id: 'gull', shape: circle(1075, 185, 42), label: 'A Storm Gull', when: () => true },
        { id: 'sea', shape: rect(60, 90, 700, 180), label: 'The Black Sea', when: () => true },
        { id: 'to-entry', shape: rect(1130, 300, 130, 130), label: 'Path to the Lighthouse →', when: () => true },
      ];
    case 'entry':
      return [
        { id: 'door', shape: rect(480, 140, 320, 420), label: f.doorUnlocked ? 'Iron Door — open' : 'Iron Door — locked', when: () => true },
        { id: 'notice', shape: rect(120, 180, 200, 160), label: 'Notice Board', when: () => true },
        { id: 'lantern-hook', shape: circle(980, 260, 55), label: 'Hand Lantern', when: () => !state.inventory.includes('lantern') },
        { id: 'to-shore', shape: rect(0, 300, 110, 130), label: '← Back to the Shore', when: () => true },
      ];
    case 'stairs':
      return [
        { id: 'portrait', shape: rect(180, 150, 200, 230), label: 'Portrait of Keeper Bram', when: () => true },
        { id: 'stairs-up', shape: rect(520, 120, 240, 440), label: 'Stairs Up — Lamp Room', when: () => true },
        { id: 'cellar-door', shape: rect(880, 300, 240, 280), label: 'Cellar Door', when: () => true },
        { id: 'to-entry', shape: rect(0, 300, 110, 130), label: '← Back to the Door', when: () => true },
      ];
    case 'cellar': {
      // In the dark you can still work by feel — the oil can, matches and
      // rag hang by the door, and the drum tap is found by smell. But the
      // cat and his toolbox are deep in the dark: they need real light.
      const base = [
        { id: 'drum', shape: rect(180, 300, 240, 260), label: 'Oil Drum', when: () => true },
        { id: 'oil-can', shape: rect(480, 220, 160, 100), label: 'Oil Can', when: () => !state.inventory.includes('oil-can') },
        { id: 'matches', shape: rect(700, 240, 140, 80), label: 'Tin of Matches', when: () => !state.inventory.includes('matches') },
        { id: 'rag', shape: rect(900, 220, 120, 100), label: 'Oiled Rag', when: () => !state.inventory.includes('rag') },
        { id: 'to-stairs', shape: rect(0, 300, 110, 130), label: '← Back to the Stairs', when: () => true },
      ];
      if (!lit) {
        // Darkness is checked last: the shelves and drum are found first.
        return [
          ...base,
          { id: 'darkness', shape: rect(150, 120, 980, 440), label: 'Darkness', when: () => true },
        ];
      }
      return [
        ...base,
        { id: 'toolbox', shape: rect(880, 420, 240, 140), label: f.catFed ? 'Toolbox' : 'Toolbox — guarded by Marlow', when: () => true },
        { id: 'cat', shape: circle(1000, 400, 48), label: 'Marlow, the Lighthouse Cat', when: () => !f.catFed },
      ];
    }
    case 'lamp':
      return [
        { id: 'lens', shape: circle(640, 255, 115), label: f.lensClean ? 'Great Lens — clear' : 'Great Lens — salt-caked', when: () => true },
        { id: 'wick', shape: rect(555, 385, 170, 115), label: 'Wick Housing', when: () => true },
        { id: 'crank', shape: rect(180, 380, 180, 180), label: f.crankFixed ? 'Crank — free' : 'Crank — jammed', when: () => true },
        { id: 'tide-chart', shape: rect(260, 180, 180, 140), label: 'Tide Chart', when: () => true },
        { id: 'logbook', shape: rect(900, 200, 180, 140), label: "Keeper's Logbook", when: () => true },
        { id: 'lamp-log', shape: rect(900, 380, 180, 100), label: 'Lamp-Room Log', when: () => true },
        { id: 'drawer', shape: rect(900, 500, 180, 100), label: f.drawerOpened ? 'Drawer — open' : 'Drawer — three brass dials', when: () => true },
        { id: 'to-stairs', shape: rect(0, 300, 110, 130), label: '← Down the Stairs', when: () => true },
      ];
    default:
      return [];
  }
}

export function createWorld(random) {
  const decor = {
    gullX: 1040 + random.range(-30, 60),
    waves: Array.from({ length: 7 }, (_, i) => ({ x: 80 + i * 160, y: 150 + random.range(-14, 14), w: 90 + random.range(0, 70) })),
    stars: Array.from({ length: 40 }, () => ({ x: random.range(0, 1280), y: random.range(70, 300), r: random.range(0.6, 2.2) })),
  };

  let state;
  function fresh() {
    return {
      scene: 'shore',
      inventory: [],
      selected: null,
      flags: {},
      log: [],
      message: 'Rain hammers the rocks. The lighthouse stands dark against the storm — and somewhere out there, the Merryweather is coming in.',
      timer: NIGHT_SECONDS,
      elapsed: 0,
      tasks: [],
      clues: [],
      feats: [],
      won: false,
      lost: false,
      decor,
    };
  }
  state = fresh();

  function addLog(text) {
    state.log.push(text);
    if (state.log.length > 60) state.log.shift();
    state.message = text;
  }
  function give(item) {
    if (!state.inventory.includes(item)) state.inventory.push(item);
  }
  function has(item) {
    return state.inventory.includes(item);
  }
  function solve(task, text, featId) {
    if (!state.tasks.includes(task)) state.tasks.push(task);
    if (featId && !state.feats.includes(featId)) state.feats.push(featId);
    addLog(text);
    return EVENT_SOLVE;
  }
  function clue(id, text) {
    if (!state.clues.includes(id)) {
      state.clues.push(id);
      addLog(text);
      return EVENT_EXAMINE;
    }
    addLog(text);
    return EVENT_EXAMINE;
  }
  function lampChecklist() {
    const f = state.flags;
    return { wick: !!f.wickInstalled, oil: !!f.wickOiled, lens: !!f.lensClean, crank: !!f.crankFixed };
  }
  function lampReady() {
    const c = lampChecklist();
    return c.wick && c.oil && c.lens && c.crank;
  }

  function moveTo(scene) {
    state.scene = scene;
    state.selected = null;
    addLog(`— ${SCENE_NAMES[scene]} —`);
    return EVENT_MOVE;
  }

  // Using one inventory item on another (oil on lantern, match on lantern).
  function useItemOnItem(item, target) {
    if (!has(item) || !has(target)) return EVENT_ERROR;
    if (item === 'oil-can' && target === 'lantern') {
      if (!state.flags.oilFilled) { addLog('The can is empty. Fill it at the oil drum in the cellar first.'); return EVENT_ERROR; }
      if (state.flags.lanternFilled) { addLog('The lantern is already full of oil.'); return EVENT_ERROR; }
      state.flags.lanternFilled = true;
      addLog('You pour oil into the hand lantern until it brims. Now it needs a flame.');
      return EVENT_PICKUP;
    }
    if (item === 'matches' && target === 'lantern') {
      if (state.flags.lanternLit) { addLog('The lantern is already burning.'); return EVENT_ERROR; }
      if (!state.flags.lanternFilled) { addLog('No oil in the lantern — a match would only spit and die. Fill it first.'); return EVENT_ERROR; }
      state.flags.lanternLit = true;
      return solve('lantern', 'The match catches. Warm light blooms in the lantern — the dark steps back.', 'lantern');
    }
    addLog(`The ${ITEM_DEFS[item].name.toLowerCase()} does nothing to the ${ITEM_DEFS[target].name.toLowerCase()}.`);
    return EVENT_ERROR;
  }

  // Using an inventory item on a scene hotspot.
  function useItemOn(item, target) {
    const f = state.flags;
    if (item === 'driftwood' && target === 'boat') {
      if (f.boatLifted) { addLog('The boat is already levered up.'); return EVENT_ERROR; }
      f.boatLifted = true;
      return solve('boat', 'The spar bites, the boat groans up — and there, in the wet sand beneath it: a brass key.', 'boat');
    }
    if (item === 'brass-key' && target === 'door') {
      if (f.doorUnlocked) { addLog('The door is already unlocked.'); return EVENT_ERROR; }
      f.doorUnlocked = true;
      return solve('door', 'The key turns with a rusted scream. The lighthouse door stands open.');
    }
    if (item === 'fish' && (target === 'cat' || target === 'toolbox')) {
      if (f.catFed) { addLog('Marlow is already fed and purring.'); return EVENT_ERROR; }
      f.catFed = true;
      state.inventory = state.inventory.filter((i) => i !== 'fish');
      return solve('cat', 'Marlow snatches the fish, purring like a small engine, and pads off the toolbox.', 'cat');
    }
    if (item === 'oil-can' && target === 'drum') {
      if (f.oilFilled) { addLog('The can is already full.'); return EVENT_ERROR; }
      f.oilFilled = true;
      addLog('You work the drum tap. The can fills, dark and sweet-smelling.');
      return EVENT_PICKUP;
    }
    if (item === 'oil-can' && target === 'wick') {
      if (!f.oilFilled) { addLog('The can is empty. Fill it at the oil drum first.'); return EVENT_ERROR; }
      if (!f.wickInstalled) { addLog('There is no wick in the housing to oil — the old one burned away. Find a spare.'); return EVENT_ERROR; }
      if (f.wickOiled) { addLog('The wick is already oiled.'); return EVENT_ERROR; }
      f.wickOiled = true;
      addLog('Oil soaks up the fresh wick, darkening it. It will take a flame now.');
      return EVENT_PICKUP;
    }
    if (item === 'spare-wick' && target === 'wick') {
      if (f.wickInstalled) { addLog('A wick is already fitted.'); return EVENT_ERROR; }
      f.wickInstalled = true;
      state.inventory = state.inventory.filter((i) => i !== 'spare-wick');
      addLog('You thread the fresh wick into the housing and trim it neat. It needs oil before it will burn.');
      return EVENT_PICKUP;
    }
    if (item === 'rag' && target === 'lens') {
      if (f.lensClean) { addLog('The lens already gleams.'); return EVENT_ERROR; }
      f.lensClean = true;
      if (!state.feats.includes('lens')) state.feats.push('lens');
      addLog('The rag circles, and the salt-caked lens clears pane by pane until it shines like held moonlight.');
      return EVENT_SOLVE;
    }
    if (item === 'wrench' && target === 'crank') {
      if (f.crankFixed) { addLog('The crank already turns freely.'); return EVENT_ERROR; }
      f.crankFixed = true;
      return solve('crank', 'The wrench bites the bolt — one firm turn, and the jammed crank swings free. Bram was right: never force it.');
    }
    if (item === 'lantern' && target === 'wick') {
      if (!f.lanternLit) { addLog('The hand lantern is dark. Light it first — oil, then a match.'); return EVENT_ERROR; }
      if (!lampReady()) {
        const c = lampChecklist();
        const missing = [];
        if (!c.wick) missing.push('a fresh wick fitted');
        if (!c.oil) missing.push('the wick oiled');
        if (!c.lens) missing.push('the lens cleaned');
        if (!c.crank) missing.push('the crank freed');
        addLog(`Not yet — the lamp still needs ${missing.join(', ')}.`);
        return EVENT_ERROR;
      }
      f.lampLit = true;
      state.won = true;
      if (!state.tasks.includes('lamp')) state.tasks.push('lamp');
      if (!state.feats.includes('keeper')) state.feats.push('keeper');
      addLog('The wick catches with a soft whoomph. The great lens gathers the flame — and a blade of light sweeps out across the storm.');
      return EVENT_WIN;
    }
    if (item === 'matches' && target === 'wick') {
      addLog('A bare match would gutter out in this draught. Light the wick with the lit hand lantern instead.');
      return EVENT_ERROR;
    }
    addLog(`The ${ITEM_DEFS[item].name.toLowerCase()} has no use on that.`);
    return EVENT_ERROR;
  }

  // Clicking a hotspot with nothing selected.
  function interact(id) {
    const f = state.flags;
    switch (id) {
      case 'driftwood': give('driftwood'); addLog('You take the driftwood spar. Stout — it would lever something heavy.'); return EVENT_PICKUP;
      case 'brass-key': give('brass-key'); addLog('You pocket the brass key. It is heavy, and cold as the sea.'); return EVENT_PICKUP;
      case 'crate': give('fish'); addLog('Inside the crate: a paper twist of dried fish. Supper, once. Now — bait, perhaps.'); return EVENT_PICKUP;
      case 'gull': addLog('The gull watches you with one yellow eye, unimpressed by the storm, the dark, or you.'); return EVENT_EXAMINE;
      case 'sea': addLog('Black water, white teeth of foam. Somewhere out there the Merryweather is running before the wind, blind.'); return EVENT_EXAMINE;
      case 'to-entry': return moveTo('entry');
      case 'to-shore': return moveTo('shore');
      case 'to-stairs': return moveTo('stairs');
      case 'door':
        if (!f.doorUnlocked) { addLog('Locked fast. The keyhole is big, brass, and very old.'); return EVENT_ERROR; }
        return moveTo('stairs');
      case 'notice':
        return clue('notice', 'NOTICE — "Lamp out since dusk. Keeper Bram ashore for medicine. Whoever reads this: the light must burn before dawn, or the Merryweather grounds on Gull Rock."');
      case 'lantern-hook': give('lantern'); addLog('You lift the hand lantern from its hook. Empty, but sound. It wants oil and a match.'); return EVENT_PICKUP;
      case 'portrait':
        return clue('portrait', 'Keeper Bram, oilskin and grey beard, painted over the stair. A note under it: "The crank sticks in the cold. One firm turn with the wrench — never force it, or it snaps."');
      case 'stairs-up':
        if (!f.lanternLit) { addLog('The stair spirals up into pitch dark. You will not climb blind — the hand lantern must be lit first.'); return EVENT_ERROR; }
        return moveTo('lamp');
      case 'cellar-door': return moveTo('cellar');
      case 'darkness': addLog('Darkness, oil-smell, and something small moving. You cannot see a thing down here without light.'); return EVENT_EXAMINE;
      case 'drum': addLog('The oil drum, half full, tap stiff with cold. The oil can drinks from here.'); return EVENT_EXAMINE;
      case 'oil-can': give('oil-can'); addLog('You take the dented oil can. The drum across the cellar will fill it.'); return EVENT_PICKUP;
      case 'matches': give('matches'); addLog('A waxed tin of matches, still dry. Just.'); return EVENT_PICKUP;
      case 'rag': give('rag'); addLog('You take the oiled rag from its hook. Made for polishing glass.'); return EVENT_PICKUP;
      case 'cat': addLog('Marlow sits square on the toolbox, tail curled, daring you to move him. He smells fish on you — or wishes he did.'); return EVENT_EXAMINE;
      case 'toolbox':
        if (!f.catFed) { addLog('Marlow will not budge. Something in the toolbox — a wrench, by the shape of it — waits behind one stubborn cat.'); return EVENT_ERROR; }
        if (has('wrench')) { addLog('The toolbox is empty now, save for shims and a bent nail.'); return EVENT_EXAMINE; }
        give('wrench'); addLog('You lift Keeper Bram\'s wrench from the toolbox. It fits the crank bolt exactly — you can feel it.'); return EVENT_PICKUP;
      case 'lens':
        if (!f.lensClean) { addLog('The great lens is caked white with salt. No light could shine through that — it needs the oiled rag.'); return EVENT_EXAMINE; }
        addLog('The lens gleams, clean as held moonlight. Ready.'); return EVENT_EXAMINE;
      case 'wick': {
        const c = lampChecklist();
        if (!c.wick) { addLog('The wick housing gapes empty — the old wick burned through to ash. A spare is kept somewhere in this room.'); return EVENT_EXAMINE; }
        if (!c.oil) { addLog('A fresh wick, fitted but dry. Oil it from the can first.'); return EVENT_EXAMINE; }
        addLog(`Wick: fitted and oiled. Lens: ${c.lens ? 'clean' : 'still salt-caked'}. Crank: ${c.crank ? 'free' : 'still jammed'}. Then the lit lantern does the rest.`);
        return EVENT_EXAMINE;
      }
      case 'crank':
        if (!f.crankFixed) { addLog('The crank is jammed solid with cold and rust. Bram\'s note said: one firm turn with the wrench — never force it.'); return EVENT_EXAMINE; }
        addLog('The crank turns smooth as a mill wheel. The lamp can rise.'); return EVENT_EXAMINE;
      case 'tide-chart':
        return clue('tide', 'Tide chart, inked in Bram\'s hand: "Merryweather due past Gull Rock at first light. No lamp, no ship. The rocks do not forgive."');
      case 'logbook':
        return clue('logbook', 'The logbook, last entry in a shaking hand: "Wick burned through. Spare in the drawer — dials set to the year the lamp was lit: 214." The drawer has three brass dials.');
      case 'lamp-log':
        return clue('lamp-log', 'Lamp-room log: "Third night the wick has burned through. The lens salts over in a single storm. The crank sticks. All three want tending before the lamp will burn."');
      case 'drawer':
        if (f.drawerOpened) { addLog('The drawer stands open and empty.'); return EVENT_EXAMINE; }
        if (!state.clues.includes('logbook')) { addLog('A drawer with three brass dials, locked. No code written anywhere obvious — the keeper\'s logbook might say.'); return EVENT_ERROR; }
        f.drawerOpened = true;
        give('spare-wick');
        return solve('drawer', 'Dials turn: 2 — 1 — 4. The drawer clicks open. Inside, coiled neat in paper: a spare wick.', 'code');
      default:
        addLog('Nothing happens.');
        return EVENT_NONE;
    }
  }

  const world = {
    state,
    reset() {
      state = fresh();
      world.state = state;
    },
    hotspots() {
      return hotspotDefs(state).filter((h) => h.when());
    },
    hotspotAt(x, y) {
      return world.hotspots().find((h) => inside(h.shape, x, y)) ?? null;
    },
    hoverLabel(x, y) {
      const h = world.hotspotAt(x, y);
      return h ? h.label : null;
    },
    lampChecklist,
    lampReady,
    tasksDone() { return state.tasks.length; },
    cluesDone() { return state.clues.length; },
    featsEarned() { return FEATS.filter((f) => state.feats.includes(f.id)); },
    score() {
      return state.tasks.length * 100 + state.clues.length * 25 + state.feats.length * 50 + (state.won ? Math.max(0, Math.round(state.timer)) : 0);
    },
    bestKey: BEST_KEY,
    tick(dt) {
      if (state.won || state.lost) return EVENT_NONE;
      state.elapsed += dt;
      state.timer -= dt;
      if (state.timer <= 0) {
        state.timer = 0;
        state.lost = true;
        addLog('Dawn breaks grey over the rocks. Too late — out in the surf, the Merryweather\'s mast is already going down.');
        return EVENT_LOSE;
      }
      return EVENT_NONE;
    },
    selectItem(id) {
      if (id === null) { state.selected = null; return; }
      if (!state.inventory.includes(id)) return;
      state.selected = state.selected === id ? null : id;
    },
    toggleSlot(index) {
      const item = state.inventory[index];
      if (!item) return EVENT_NONE;
      world.selectItem(item);
      return EVENT_EXAMINE;
    },
    // A click in the scene. Returns an event bitmask for sounds.
    clickScene(x, y) {
      if (state.won || state.lost) return EVENT_NONE;
      const h = world.hotspotAt(x, y);
      if (!h) {
        state.selected = null;
        return EVENT_NONE;
      }
      if (state.selected) {
        const item = state.selected;
        state.selected = null;
        return useItemOn(item, h.id);
      }
      return interact(h.id);
    },
    // A click on an inventory slot (by item id, resolved by the caller).
    clickItem(item) {
      if (state.won || state.lost) return EVENT_NONE;
      if (state.selected && state.selected !== item) {
        const first = state.selected;
        state.selected = null;
        return useItemOnItem(first, item);
      }
      world.selectItem(item);
      return EVENT_EXAMINE;
    },
    // A nudge toward the next unsolved step, in Wren's own words. The
    // clock keeps running — a hint is help, not a pause.
    hint() {
      if (state.won || state.lost) return EVENT_NONE;
      const f = state.flags;
      let text;
      if (!f.boatLifted) {
        text = has('driftwood')
          ? 'Hint — lever the rowboat with the driftwood spar. Something is buried under it.'
          : 'Hint — pick up the driftwood spar on the beach. It looks strong enough to lever with.';
      } else if (!has('brass-key')) {
        text = 'Hint — the brass key is lying in the wet sand under the rowboat.';
      } else if (!f.doorUnlocked) {
        text = 'Hint — the brass key fits the iron door of the lighthouse.';
      } else if (!has('lantern')) {
        text = 'Hint — take the hand lantern from its hook by the door. The dark below will need it.';
      } else if (!f.lanternLit) {
        if (!has('oil-can')) text = 'Hint — the oil can hangs on a shelf in the cellar. Your hands can find it by feel in the dark.';
        else if (!f.oilFilled) text = 'Hint — fill the oil can at the drum in the cellar (select the can, then click the drum).';
        else if (!f.lanternFilled) text = 'Hint — pour oil into the hand lantern (select the oil can, then click the lantern).';
        else if (!has('matches')) text = 'Hint — the tin of matches is on the cellar shelf, next to the oil can.';
        else text = 'Hint — light the lantern with a match (select the matches, then click the lantern).';
      } else if (!f.drawerOpened) {
        text = state.clues.includes('logbook')
          ? 'Hint — the logbook says the drawer dials turn to 2 — 1 — 4.'
          : 'Hint — read the keeper’s logbook in the lamp room. It names the drawer code.';
      } else if (!f.catFed) {
        text = has('fish')
          ? 'Hint — offer the dried fish to Marlow the cat. He guards the toolbox.'
          : 'Hint — Marlow the cat guards the toolbox. There was dried fish in the supply crate on the shore.';
      } else if (!f.crankFixed) {
        text = 'Hint — the crank bolt wants Keeper Bram’s wrench: one firm turn, never force it.';
      } else {
        const c = lampChecklist();
        if (!c.wick) text = 'Hint — fit the spare wick into the wick housing (select it, then click the housing).';
        else if (!c.oil) text = 'Hint — oil the fitted wick with the oil can (select the can, then click the housing).';
        else if (!c.lens) text = 'Hint — polish the salt-caked lens with the oiled rag.';
        else if (!c.crank) text = 'Hint — free the jammed crank with the wrench.';
        else text = 'Hint — everything is ready. Touch the lit hand lantern to the wick housing and light the lamp.';
      }
      addLog(text);
      return EVENT_EXAMINE;
    },
  };
  return world;
}
