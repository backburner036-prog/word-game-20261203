// Kata Nusantara — loop utama: gambar tiap frame, timer tiap detik.
import { createAudio } from './audio.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { applyShot } from './shots.js';
import { createState, tick } from './state.js';
import { FIELD } from './config.js';

const canvas = document.getElementById('game');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const ctx = canvas.getContext('2d');

const state = createState();
const audio = createAudio();
const layoutRef = { current: null };
attachInput(canvas, state, audio, layoutRef);

// Hook screenshot deterministik: ?shot=start|play|streak|over
const params = new URLSearchParams(window.location.search);
if (params.has('shot')) applyShot(state, params);

// Dipakai tes Playwright: mainkan 1 ronde penuh dari luar.
window.__game = {
  state,
  start: () => { state.screen = 'start'; },
  answer: () => (state.word ? state.word.word : ''),
  score: () => state.score,
};

let last = performance.now();
let lastTickSecond = -1;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  tick(state, dt);
  // Bunyi detik saat waktu hampir habis.
  if (state.screen === 'play' && state.flash === 0) {
    const s = Math.ceil(state.timeLeft);
    if (s <= 5 && s !== lastTickSecond && s > 0) {
      lastTickSecond = s;
      audio.tick();
    }
  }
  layoutRef.current = render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
