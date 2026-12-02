// Kata Nusantara — keadaan permainan: ronde, skor, streak, nyawa, peta.
// Satu kata per ronde; kata benar membuka 1 keping Peta Nusantara.
import { HINT_COST, LIVES, MAP_ISLANDS_TOTAL, isBonusRound, pointsFor, timeForRound, wordLengthForRound } from './config.js';
import { WORDS, wordsOfLength } from './words.js';

/** RNG kecil yang bisa di-seed (untuk screenshot deterministik). */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleLetters(letters, rand) {
  const arr = letters.split('');
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Jangan biarkan acakan kebetulan sama dengan kata aslinya.
  if (arr.join('') === letters) [arr[0], arr[1]] = [arr[1], arr[0]];
  return arr;
}

export function createState(seed) {
  return {
    screen: 'start', // start | play | over
    rand: mulberry32(seed ?? (Date.now() % 2147483647)),
    usedWords: new Set(),
    score: 0,
    best: 0,
    streak: 0,
    bestStreak: 0,
    round: 1,
    lives: LIVES,
    islands: 0, // keping peta yang terbuka
    word: null, // {word, category, hint}
    scrambled: [],
    picked: [], // indeks tile yang sudah dipilih, berurutan
    answer: '',
    timeLeft: 0,
    timeMax: 0,
    message: '',
    messageKind: '', // '' | 'good' | 'bad'
    messageTimer: 0,
    extraHint: false,
    flash: 0, // 1 = benar (hijau), -1 = salah (merah)
    flashTimer: 0,
    lastGain: 0,
    wordsSolved: 0,
    time: 0,
  };
}

export function pickWord(state, length) {
  const pool = wordsOfLength(length).filter((w) => !state.usedWords.has(w.word));
  const list = pool.length > 0 ? pool : wordsOfLength(length);
  if (pool.length === 0) state.usedWords.clear();
  const entry = list[Math.floor(state.rand() * list.length)];
  state.usedWords.add(entry.word);
  return entry;
}

export function startRound(state) {
  const length = wordLengthForRound(state.round);
  state.word = pickWord(state, length);
  state.scrambled = shuffleLetters(state.word.word, state.rand);
  state.picked = [];
  state.answer = '';
  state.timeMax = timeForRound(state.round);
  state.timeLeft = state.timeMax;
  state.extraHint = false;
  state.flash = 0;
  state.flashTimer = 0;
  state.lastGain = 0;
}

export function startGame(state) {
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.round = 1;
  state.lives = LIVES;
  state.islands = 0;
  state.wordsSolved = 0;
  state.usedWords.clear();
  state.message = '';
  state.messageKind = '';
  state.screen = 'play';
  startRound(state);
}

/** Pilih satu huruf dari tile acak (klik atau ketik). */
export function pickLetter(state, tileIndex) {
  if (state.screen !== 'play' || state.flash !== 0) return false;
  if (state.picked.includes(tileIndex)) return false;
  if (state.answer.length >= state.word.word.length) return false;
  state.picked.push(tileIndex);
  state.answer += state.scrambled[tileIndex];
  return true;
}

export function unpickLast(state) {
  if (state.screen !== 'play' || state.flash !== 0) return false;
  const last = state.picked.pop();
  if (last === undefined) return false;
  state.answer = state.answer.slice(0, -1);
  return true;
}

/** Petunjuk ekstra: ungkap huruf pertama, bayar 15 poin. */
export function buyHint(state) {
  if (state.screen !== 'play' || state.extraHint || state.flash !== 0) return false;
  if (state.score < HINT_COST) return false;
  state.score -= HINT_COST;
  state.extraHint = true;
  state.message = `Petunjuk: kata dimulai huruf ${state.word.word[0]}`;
  state.messageKind = '';
  state.messageTimer = 3;
  return true;
}

export function submitAnswer(state) {
  if (state.screen !== 'play' || state.flash !== 0) return 'idle';
  if (state.answer.length !== state.word.word.length) {
    state.message = 'Lengkapi dulu semua huruf!';
    state.messageKind = 'bad';
    state.messageTimer = 1.6;
    return 'short';
  }
  if (state.answer === state.word.word) {
    const bonus = isBonusRound(state.round);
    const gain = pointsFor(state.word.word, state.streak, Math.ceil(state.timeLeft), bonus);
    state.score += gain;
    state.lastGain = gain;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.wordsSolved += 1;
    state.islands = Math.min(MAP_ISLANDS_TOTAL, state.islands + 1);
    state.flash = 1;
    state.flashTimer = 1.1;
    state.message = bonus
      ? `RONDE BONUS! +${gain} poin — ${state.word.word} benar!`
      : `Benar! +${gain} poin — 1 keping peta terbuka!`;
    state.messageKind = 'good';
    state.messageTimer = 1.1;
    return 'correct';
  }
  state.streak = 0;
  state.lives -= 1;
  state.flash = -1;
  state.flashTimer = 0.9;
  state.message = `Salah! Jawabannya: ${state.word.word} — 1 nyawa hilang`;
  state.messageKind = 'bad';
  state.messageTimer = 0.9;
  if (state.lives <= 0) state.pendingOver = true;
  return 'wrong';
}

export function loseLifeTimeout(state) {
  state.streak = 0;
  state.lives -= 1;
  state.message = `Waktu habis! Jawabannya: ${state.word.word}`;
  state.messageKind = 'bad';
  state.messageTimer = 1.4;
  state.flash = -1;
  state.flashTimer = 1.4;
  if (state.lives <= 0) state.pendingOver = true;
}

export function advanceAfterFlash(state) {
  state.flash = 0;
  if (state.pendingOver) {
    state.pendingOver = false;
    state.screen = 'over';
    state.best = Math.max(state.best, state.score);
    return;
  }
  state.round += 1;
  startRound(state);
}

/** Detik per frame: timer jalan, pesan memudar, flash selesai → ronde berikut. */
export function tick(state, dt) {
  state.time += dt;
  if (state.messageTimer > 0) {
    state.messageTimer -= dt;
    if (state.messageTimer <= 0) { state.message = ''; state.messageKind = ''; }
  }
  if (state.screen !== 'play') return;
  if (state.flash !== 0) {
    state.flashTimer -= dt;
    if (state.flashTimer <= 0) advanceAfterFlash(state);
    return;
  }
  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    loseLifeTimeout(state);
  }
}

export { WORDS };
