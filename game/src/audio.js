// Small WebAudio sounds, made from oscillators — no audio files, no network.
// Every sound is a real event: a click, a pickup, a puzzle solved, a mistake.

export function createAudio() {
  let ctx = null;
  let enabled = true;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      return null;
    }
    return ctx;
  }

  function tone(freq, dur, type, gain, when = 0) {
    const ac = ensure();
    if (!ac || !enabled) return;
    try {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gain, ac.currentTime + when);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(ac.currentTime + when);
      osc.stop(ac.currentTime + when + dur + 0.02);
    } catch { /* sound is decoration; the game never depends on it */ }
  }

  return {
    unlock() {
      const ac = ensure();
      if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
    },
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    click() { tone(660, 0.06, 'triangle', 0.05); },
    pickup() { tone(520, 0.09, 'sine', 0.08); tone(780, 0.12, 'sine', 0.06, 0.07); },
    solve() { tone(523, 0.12, 'triangle', 0.08); tone(659, 0.12, 'triangle', 0.08, 0.1); tone(784, 0.2, 'triangle', 0.08, 0.2); },
    error() { tone(180, 0.18, 'sawtooth', 0.05); },
    move() { tone(392, 0.07, 'sine', 0.05); },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.09, i * 0.14));
    },
    lose() {
      [392, 330, 262, 196].forEach((f, i) => tone(f, 0.35, 'sine', 0.08, i * 0.18));
    },
  };
}
