// Kata Nusantara — suara synth WebAudio, tanpa file audio.
// Nada pentatonik pelog: klik, benar, salah, petunjuk, game over.
export function createAudio() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, when) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + (when || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }
  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    click() { tone(660, 0.07, 'triangle', 0.08); },
    pick() { tone(520, 0.08, 'sine', 0.1); },
    unpick() { tone(380, 0.06, 'sine', 0.07); },
    correct() {
      // Arpeggio naik ala gamelan: C E G C.
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, i * 0.09));
    },
    wrong() { tone(196, 0.3, 'sawtooth', 0.07); tone(147, 0.35, 'sawtooth', 0.06, 0.08); },
    hint() { tone(880, 0.12, 'sine', 0.09); tone(1175, 0.16, 'sine', 0.08, 0.1); },
    tick() { tone(980, 0.05, 'square', 0.04); },
    over() {
      [392, 330, 262, 196].forEach((f, i) => tone(f, 0.35, 'triangle', 0.1, i * 0.16));
    },
  };
}
