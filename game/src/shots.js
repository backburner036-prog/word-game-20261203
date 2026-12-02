// Kata Nusantara — hook deterministik untuk screenshot.
// Dipakai Playwright: ?shot=start | ?shot=play&score=..&streak=..&round=..
// | ?shot=streak | ?shot=over. Semua angka ditulis langsung ke state
// supaya tiap shot bisa diulang persis.
import { createState, startGame, startRound } from './state.js';

export function applyShot(state, params) {
  const shot = params.get('shot') || 'start';
  const num = (key, fallback) => {
    const raw = params.get(key);
    if (raw === null || raw === '') return fallback;
    const v = Number(raw);
    return Number.isFinite(v) ? v : fallback;
  };
  const seed = num('seed', 7);
  const fresh = createState(seed);
  Object.assign(state, fresh);

  if (shot === 'start') {
    state.screen = 'start';
    state.time = 1.0;
    return;
  }

  startGame(state);
  state.score = num('score', 120);
  state.streak = num('streak', 2);
  state.bestStreak = state.streak;
  state.round = num('round', 3);
  state.lives = num('lives', 3);
  state.islands = num('islands', 4);
  state.wordsSolved = num('solved', 4);
  startRound(state);
  state.timeLeft = num('timeLeft', state.timeMax * 0.7);

  if (shot === 'play') {
    // Mid-game: sebagian huruf sudah dipilih, jawaban hampir lengkap.
    const target = state.word.word;
    for (let i = 0; i < target.length - 1; i++) {
      const idx = state.scrambled.findIndex(
        (letter, j) => letter === target[i] && !state.picked.includes(j),
      );
      if (idx !== -1) {
        state.picked.push(idx);
        state.answer += state.scrambled[idx];
      }
    }
    state.message = 'Satu huruf lagi!';
    state.messageKind = '';
    state.messageTimer = 99;
    return;
  }

  if (shot === 'streak') {
    // Streak x3, kata panjang, pengali terlihat di HUD.
    state.score = num('score', 340);
    state.streak = 3;
    state.bestStreak = 3;
    state.round = 6;
    state.islands = 7;
    state.wordsSolved = 8;
    startRound(state);
    state.timeLeft = state.timeMax * 0.55;
    const target = state.word.word;
    for (let i = 0; i < Math.min(3, target.length); i++) {
      const idx = state.scrambled.findIndex(
        (letter, j) => letter === target[i] && !state.picked.includes(j),
      );
      if (idx !== -1) {
        state.picked.push(idx);
        state.answer += state.scrambled[idx];
      }
    }
    state.message = 'STREAK x2.5 — lanjutkan beruntunnya!';
    state.messageKind = 'good';
    state.messageTimer = 99;
    return;
  }

  if (shot === 'over') {
    state.screen = 'over';
    state.score = num('score', 480);
    state.lives = 0;
    state.streak = 0;
    state.bestStreak = 5;
    state.wordsSolved = 9;
    state.islands = 8;
    return;
  }
}
