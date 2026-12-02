// Kata Nusantara — semua angka tuning dan warna di satu tempat.
// Lapangan logis tetap 1280x720; renderer menyesuaikan ke jendela.
export const FIELD = { width: 1280, height: 720 };

export const LIVES = 3;
export const HINT_COST = 15;
export const MAP_ISLANDS_TOTAL = 12;

/** Kata makin panjang tiap 3 ronde; waktu makin ketat tiap ronde. */
export function wordLengthForRound(round) {
  return Math.min(4 + Math.floor((round - 1) / 3), 8);
}
export function timeForRound(round) {
  return Math.max(20, 50 - 2 * (round - 1));
}
export function isBonusRound(round) {
  return round % 5 === 0;
}
/** Pengali streak: 1, 1.5, 2, 2.5, 3 (streak 0..4+). */
export function streakMultiplier(streak) {
  return 1 + Math.min(streak, 4) * 0.5;
}
export function pointsFor(word, streak, secondsLeft, bonus) {
  const base = word.length * 10 + secondsLeft;
  return Math.round(base * streakMultiplier(streak) * (bonus ? 2 : 1));
}

export const PALETTE = {
  skyTop: '#2b1055',
  skyMid: '#7597de',
  skyLow: '#ff7e5f',
  sea: '#1d3557',
  sand: '#f4d35e',
  ink: '#1b1035',
  panel: 'rgba(27,16,53,0.82)',
  panelEdge: '#f4d35e',
  tile: '#fff3d6',
  tileUsed: '#5a4a7a',
  tileText: '#1b1035',
  accent: '#ffb703',
  accent2: '#fb8500',
  good: '#06d6a0',
  bad: '#ef476f',
  cloud: 'rgba(255,255,255,0.10)',
  cloudEdge: 'rgba(255,255,255,0.22)',
  islandLocked: '#3d2b63',
  islandOpen: '#ffd166',
  text: '#fff8e7',
  muted: '#d8c9f0',
};
