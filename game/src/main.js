// The Last Light of Gull Rock — boot and the main loop.
// Point and click: hover for tooltips, click to examine, take and use.
// ?seed=N fixes the night; ?shot=start|play|puzzle|end stages a screenshot
// scene and sets window.__shotReady when it has painted.

import { BEST_KEY, HINT_BUTTON } from './config.js';
import { createRandom } from './random.js';
import {
  EVENT_ERROR,
  EVENT_LOSE,
  EVENT_MOVE,
  EVENT_PICKUP,
  EVENT_SOLVE,
  EVENT_WIN,
  createWorld,
} from './world.js';
import { ACTION_CONFIRM, ACTION_HINT, ACTION_LOG, ACTION_MUTE, ACTION_PAUSE, createInput } from './input.js';
import {
  SCREEN_LOG,
  SCREEN_LOSE,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TITLE,
  SCREEN_WIN,
  createRenderer,
} from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261206;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; }
  catch { return 0; }
}
function saveBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* private window: session only */ }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, 0, 2.4, world.featsEarned(), null);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let last = performance.now();

  function announce(message) { status.textContent = message; }
  function beginNight() {
    world.reset();
    screen = SCREEN_PLAY;
    audio.unlock();
    announce('The night begins. Click things to examine them — the shore, the door, the dark.');
  }
  function soundFor(events) {
    if (events & EVENT_WIN) audio.win();
    else if (events & EVENT_LOSE) audio.lose();
    else if (events & EVENT_SOLVE) audio.solve();
    else if (events & EVENT_PICKUP) audio.pickup();
    else if (events & EVENT_MOVE) audio.move();
    else if (events & EVENT_ERROR) audio.error();
    else audio.click();
  }
  function finishIfNeeded(events) {
    if (events & EVENT_WIN) {
      screen = SCREEN_WIN;
      const score = world.score();
      if (score > best) { best = score; saveBest(best); }
      announce(`The light burns again. The Merryweather is saved. Score ${score}.`);
    } else if (events & EVENT_LOSE) {
      screen = SCREEN_LOSE;
      const score = world.score();
      if (score > best) { best = score; saveBest(best); }
      announce(`Dawn came too late. Score ${score}.`);
    }
  }

  // Inventory bar geometry, shared with the renderer: 9 slots from x=20.
  function slotAt(x, y) {
    if (y < 656 || y > 708) return -1;
    const i = Math.floor((x - 20) / 94);
    return i >= 0 && i < 9 ? i : -1;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const elapsed = Math.min((now - last) / 1000, 0.25);
    last = now;

    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const on = audio.toggle();
      announce(on ? 'Sound on.' : 'Sound off.');
    }
    if (actions & ACTION_CONFIRM) {
      audio.unlock();
      if (screen === SCREEN_TITLE || screen === SCREEN_WIN || screen === SCREEN_LOSE) beginNight();
    }
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); }
      else if (screen === SCREEN_PAUSED) { screen = SCREEN_PLAY; announce('The night resumes.'); }
      else if (screen === SCREEN_LOG) { screen = SCREEN_PLAY; announce('Log closed.'); }
    }
    if (actions & ACTION_LOG) {
      if (screen === SCREEN_PLAY) { screen = SCREEN_LOG; announce('Log open. The clock is paused while you read.'); }
      else if (screen === SCREEN_LOG) { screen = SCREEN_PLAY; announce('Log closed.'); }
    }
    if (actions & ACTION_HINT) {
      if (screen === SCREEN_PLAY) {
        world.hint();
        audio.click();
        announce(world.state.message);
      }
    }
    const slot = input.takeSlot();
    if (slot >= 0 && screen === SCREEN_PLAY) {
      const events = world.toggleSlot(slot);
      if (events) audio.click();
    }

    for (const click of input.takeClicks()) {
      audio.unlock();
      if (screen === SCREEN_TITLE || screen === SCREEN_WIN || screen === SCREEN_LOSE) { beginNight(); continue; }
      if (screen === SCREEN_PAUSED) { screen = SCREEN_PLAY; continue; }
      if (screen === SCREEN_LOG) { screen = SCREEN_PLAY; continue; }
      if (screen !== SCREEN_PLAY) continue;
      // The Hint button lives in the HUD top bar.
      if (click.x >= HINT_BUTTON.x && click.x <= HINT_BUTTON.x + HINT_BUTTON.w
        && click.y >= HINT_BUTTON.y && click.y <= HINT_BUTTON.y + HINT_BUTTON.h) {
        world.hint();
        audio.click();
        announce(world.state.message);
        continue;
      }
      const s = slotAt(click.x, click.y);
      if (s >= 0) {
        const item = world.state.inventory[s];
        if (item) {
          const events = world.clickItem(item);
          if (events) soundFor(events);
          finishIfNeeded(events);
        }
        continue;
      }
      const events = world.clickScene(click.x, click.y);
      if (events) soundFor(events);
      finishIfNeeded(events);
    }

    if (screen === SCREEN_PLAY) {
      const events = world.tick(elapsed);
      finishIfNeeded(events);
    }

    const hover = input.hover();
    let hoverInfo = null;
    if (screen === SCREEN_PLAY && hover.inside) {
      const h = world.hotspotAt(hover.x, hover.y);
      if (h) hoverInfo = { x: hover.x, y: hover.y, label: h.label, shape: h.shape };
      canvas.style.cursor = h ? 'pointer' : 'default';
    } else {
      canvas.style.cursor = 'default';
    }
    renderer.draw(world.state, screen, Math.max(world.score(), screen === SCREEN_TITLE ? best : 0), now / 1000, world.featsEarned(), hoverInfo);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused — the tab was hidden.');
    }
  });
  announce('The Last Light of Gull Rock. Press Enter or click to begin the night.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
