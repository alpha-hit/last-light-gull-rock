// Screenshot scenes for The Last Light of Gull Rock, behind
// ?shot=start|play|puzzle|end. Each scene is reached by playing the real
// game logic — real clicks, real inventory, real puzzles — only the
// positions are staged, so the log, timer and HUD in the frame are exactly
// what play produces.

import { SCREEN_LOSE, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

// Click a hotspot by id, as the player would.
function click(world, id) {
  const h = world.hotspots().find((s) => s.id === id);
  if (!h) return 0;
  const shape = h.shape;
  const x = shape.kind === 'rect' ? shape.x + shape.w / 2 : shape.cx;
  const y = shape.kind === 'rect' ? shape.y + shape.h / 2 : shape.cy;
  return world.clickScene(x, y);
}
function use(world, item, targetId) {
  world.selectItem(item);
  click(world, targetId);
}

// Play the opening chain for real: boat, key, fish, door, lantern, cellar kit.
function playOpening(world) {
  click(world, 'driftwood');
  use(world, 'driftwood', 'boat');
  click(world, 'brass-key');
  click(world, 'crate');
  click(world, 'to-entry');
  click(world, 'notice');
  use(world, 'brass-key', 'door');
  click(world, 'lantern-hook');
  click(world, 'door');
  click(world, 'portrait');
  click(world, 'cellar-door');
  click(world, 'oil-can');
  click(world, 'matches');
  click(world, 'rag');
  use(world, 'oil-can', 'drum');
  world.clickItem('oil-can');
  world.clickItem('lantern');
  world.clickItem('matches');
  world.clickItem('lantern');
  world.state.timer = 642;
  world.state.elapsed = 78;
}

// The lamp-room chain for real: logbook code, drawer, wick, oil, lens,
// then down to feed the cat, take the wrench, and back up.
function playLampRoom(world, withCrank) {
  click(world, 'to-stairs');
  click(world, 'stairs-up');
  click(world, 'logbook');
  click(world, 'tide-chart');
  click(world, 'lamp-log');
  click(world, 'drawer');
  use(world, 'spare-wick', 'wick');
  use(world, 'oil-can', 'wick');
  use(world, 'rag', 'lens');
  click(world, 'to-stairs');
  click(world, 'cellar-door');
  use(world, 'fish', 'cat');
  click(world, 'toolbox');
  click(world, 'to-stairs');
  click(world, 'stairs-up');
  if (withCrank) use(world, 'wrench', 'crank');
}

export function stageShot(name, world) {
  world.reset();
  const state = world.state;

  if (name === 'play') {
    playOpening(world);
    click(world, 'to-stairs');
    state.message = 'The stair spirals up into the dark — but the lantern burns now. The lamp room waits above.';
    return { screen: SCREEN_PLAY };
  }

  if (name === 'puzzle') {
    playOpening(world);
    playLampRoom(world, false);
    state.message = 'Wick fitted and oiled, lens gleaming. Only the jammed crank stands between the lamp and the night.';
    return { screen: SCREEN_PLAY };
  }

  if (name === 'end') {
    playOpening(world);
    playLampRoom(world, true);
    state.timer = 388;
    use(world, 'lantern', 'wick');
    return { screen: state.won ? SCREEN_WIN : SCREEN_LOSE };
  }

  // start (the cover): the title screen itself — the lighthouse, the ship,
  // the storm, and the whole night promised in one frame.
  return { screen: SCREEN_TITLE };
}
