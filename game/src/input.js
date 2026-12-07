// Pointer and keyboard input for a point-and-click game.
// The canvas reports hover (for tooltips and the pointer cursor) and a
// queue of clicks; keys handle pause, the log, muting and inventory picks.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_LOG = 4;
export const ACTION_MUTE = 8;
export const ACTION_HINT = 16;

export function createInput(canvas) {
  let actions = 0;
  const clicks = [];
  let hover = { x: -1, y: -1, inside: false };
  let selectedSlot = -1;

  function toGame(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toGame(event);
    hover = { x: p.x, y: p.y, inside: true };
  });
  canvas.addEventListener('pointerleave', () => { hover = { x: -1, y: -1, inside: false }; });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toGame(event);
    clicks.push(p);
    hover = { x: p.x, y: p.y, inside: true };
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const k = event.key.toLowerCase();
    if (k === 'enter' || k === ' ') actions |= ACTION_CONFIRM;
    else if (k === 'escape' || k === 'p') actions |= ACTION_PAUSE;
    else if (k === 'l') actions |= ACTION_LOG;
    else if (k === 'h') actions |= ACTION_HINT;
    else if (k === 'm') actions |= ACTION_MUTE;
    else if (k >= '1' && k <= '9') selectedSlot = Number(k) - 1;
  });

  return {
    takeActions() {
      const a = actions;
      actions = 0;
      return a;
    },
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
    takeSlot() {
      const s = selectedSlot;
      selectedSlot = -1;
      return s;
    },
    hover() {
      return hover;
    },
  };
}
