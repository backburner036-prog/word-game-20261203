// Kata Nusantara — semua gambar di canvas: langit senja, pola batik
// mega mendung, Peta Nusantara, HUD, tile huruf, layar start/game over.
import { FIELD, PALETTE, isBonusRound, streakMultiplier } from './config.js';

const W = FIELD.width;
const H = FIELD.height;

/** Kepulauan Nusantara, digambar sebagai gugusan elips bergaya batik. */
export const ISLANDS = [
  { name: 'Sumatra', x: 150, y: 648, rx: 58, ry: 15, rot: -0.45 },
  { name: 'Jawa', x: 340, y: 668, rx: 72, ry: 12, rot: 0.06 },
  { name: 'Kalimantan', x: 530, y: 640, rx: 58, ry: 30, rot: 0 },
  { name: 'Sulawesi', x: 705, y: 638, rx: 30, ry: 26, rot: 0.5 },
  { name: 'Papua', x: 960, y: 652, rx: 96, ry: 26, rot: -0.05 },
  { name: 'Bali', x: 425, y: 692, rx: 17, ry: 7, rot: 0 },
  { name: 'Lombok', x: 470, y: 694, rx: 13, ry: 6, rot: 0 },
  { name: 'Sumbawa', x: 520, y: 694, rx: 22, ry: 7, rot: 0 },
  { name: 'Flores', x: 590, y: 694, rx: 30, ry: 7, rot: 0 },
  { name: 'Timor', x: 700, y: 696, rx: 28, ry: 8, rot: 0 },
  { name: 'Maluku', x: 800, y: 616, rx: 15, ry: 12, rot: 0.3 },
  { name: 'Madura', x: 405, y: 658, rx: 20, ry: 6, rot: 0.1 },
];

/** Geometri interaktif (tile, tombol) — dipakai input.js juga. */
export function computeLayout(state) {
  const n = state.word ? state.word.word.length : 4;
  const tile = 76;
  const gap = 12;
  const totalW = n * tile + (n - 1) * gap;
  const x0 = (W - totalW) / 2;
  const tiles = state.scrambled.map((letter, i) => ({
    letter, x: x0 + i * (tile + gap), y: 350, w: tile, h: tile, index: i,
  }));
  const slots = Array.from({ length: n }, (_, i) => ({
    x: x0 + i * (tile + gap), y: 238, w: tile, h: tile, index: i,
  }));
  return {
    tiles, slots,
    hintButton: { x: W / 2 - 155, y: 512, w: 310, h: 46 },
    startButton: { x: W / 2 - 170, y: 556, w: 340, h: 60 },
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function megaMendung(ctx, yBase, scale, alpha) {
  // Awan mega mendung: deret setengah lingkaran bersusun, khas batik Cirebon.
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = PALETTE.cloud;
  ctx.strokeStyle = PALETTE.cloudEdge;
  ctx.lineWidth = 2;
  const r = 46 * scale;
  for (let row = 0; row < 2; row++) {
    const y = yBase + row * r * 0.9;
    const offset = row % 2 === 0 ? 0 : r;
    for (let x = -r + offset; x < W + r; x += r * 2) {
      ctx.beginPath();
      ctx.arc(x, y, r, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawSky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.45, PALETTE.skyMid);
  g.addColorStop(0.75, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.sea);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Matahari senja.
  const sun = ctx.createRadialGradient(1080, 130, 10, 1080, 130, 120);
  sun.addColorStop(0, 'rgba(255,214,102,0.95)');
  sun.addColorStop(0.4, 'rgba(255,140,66,0.55)');
  sun.addColorStop(1, 'rgba(255,140,66,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(940, 0, 280, 260);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(1080, 130, 42, 0, Math.PI * 2);
  ctx.fill();
  megaMendung(ctx, -18, 1, 0.5);
  megaMendung(ctx, H - 118, 0.8, 0.35);
}

function drawMap(ctx, state) {
  // Jalur laut peta di bawah.
  ctx.fillStyle = 'rgba(10,20,50,0.45)';
  ctx.fillRect(0, 596, W, H - 596);
  ctx.strokeStyle = 'rgba(255,209,102,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, 596);
  ctx.lineTo(W - 40, 596);
  ctx.stroke();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`PETA NUSANTARA  ${state.islands}/12 keping terbuka`, 48, 586);
  for (let i = 0; i < ISLANDS.length; i++) {
    const isl = ISLANDS[i];
    const open = i < state.islands;
    ctx.save();
    ctx.translate(isl.x, isl.y);
    ctx.rotate(isl.rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, isl.rx, isl.ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = open ? PALETTE.islandOpen : PALETTE.islandLocked;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = open ? '#7a4d00' : 'rgba(255,255,255,0.35)';
    if (!open) ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.restore();
    if (open) {
      ctx.fillStyle = '#fff3d6';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      // Pulau besar: nama di atas. Pulau kecil: selang-seling atas/bawah
      // supaya nama tetangga tidak bertabrakan.
      let labelY;
      if (isl.rx >= 25) labelY = isl.y - isl.ry - 11;
      else labelY = i % 2 === 1 ? isl.y - isl.ry - 11 : isl.y + isl.ry + 12;
      ctx.fillText(isl.name, isl.x, labelY);
    }
  }
}

function drawHud(ctx, state) {
  // Nyawa kiri atas.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 30px sans-serif';
  let hearts = '';
  for (let i = 0; i < 3; i++) hearts += i < state.lives ? '♥' : '♡';
  ctx.fillStyle = state.lives === 1 ? PALETTE.bad : '#ff5d8f';
  ctx.fillText(hearts, 36, 44);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('NYAWA', 36, 78);

  // Skor besar tengah atas.
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('SKOR', W / 2, 26);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 52px sans-serif';
  ctx.fillText(String(state.score), W / 2, 62);
  if (state.streak >= 2) {
    ctx.fillStyle = PALETTE.accent;
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`STREAK x${streakMultiplier(state.streak)}  •  ${state.streak} beruntun`, W / 2, 96);
  } else if (state.streak === 1) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('STREAK 1 — lanjutkan!', W / 2, 96);
  }

  // Ronde kanan atas.
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`RONDE ${state.round}`, W - 36, 44);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = 'bold 14px sans-serif';
  const bonus = isBonusRound(state.round);
  ctx.fillText(bonus ? 'RONDE BONUS — poin x2!' : `Kata ${state.word ? state.word.word.length : ''} huruf`, W - 36, 78);

  // Bilah waktu.
  const frac = state.timeMax > 0 ? Math.max(0, state.timeLeft / state.timeMax) : 0;
  const bw = 560;
  const bx = W / 2 - bw / 2;
  const by = 118;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRect(ctx, bx, by, bw, 12, 6);
  ctx.fill();
  ctx.fillStyle = frac < 0.25 ? PALETTE.bad : PALETTE.good;
  if (frac > 0) {
    roundRect(ctx, bx, by, bw * frac, 12, 6);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${Math.ceil(state.timeLeft)} dtk`, bx + bw + 12, by + 6);
}

function drawPlay(ctx, state, layout) {
  drawHud(ctx, state);
  const w = state.word;
  // Kategori + petunjuk.
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText(`KATEGORI: ${w.category.toUpperCase()}`, W / 2, 168);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '22px sans-serif';
  ctx.fillText(`“${w.hint}”`, W / 2, 200);

  // Kotak jawaban.
  for (const slot of layout.slots) {
    const ch = state.answer[slot.index] || '';
    ctx.fillStyle = state.flash === 1 ? 'rgba(6,214,160,0.35)'
      : state.flash === -1 ? 'rgba(239,71,111,0.35)' : 'rgba(0,0,0,0.35)';
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 12);
    ctx.fill();
    ctx.strokeStyle = state.flash === 1 ? PALETTE.good : state.flash === -1 ? PALETTE.bad : PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    if (ch) {
      ctx.fillStyle = PALETTE.text;
      ctx.font = 'bold 44px sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText(ch, slot.x + slot.w / 2, slot.y + slot.h / 2 + 2);
    } else if (state.extraHint && slot.index === 0) {
      ctx.fillStyle = PALETTE.accent;
      ctx.font = 'bold 44px sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText(w.word[0], slot.x + slot.w / 2, slot.y + slot.h / 2 + 2);
    }
  }

  // Tile huruf acak (klik atau ketik).
  for (const tile of layout.tiles) {
    const used = state.picked.includes(tile.index);
    ctx.fillStyle = used ? PALETTE.tileUsed : PALETTE.tile;
    roundRect(ctx, tile.x, tile.y, tile.w, tile.h, 12);
    ctx.fill();
    ctx.strokeStyle = used ? 'rgba(255,255,255,0.25)' : PALETTE.accent2;
    ctx.lineWidth = 3;
    ctx.stroke();
    if (!used) {
      ctx.fillStyle = PALETTE.tileText;
      ctx.font = 'bold 44px sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText(tile.letter, tile.x + tile.w / 2, tile.y + tile.h / 2 + 2);
    }
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '16px sans-serif';
  ctx.fillText('Klik huruf atau ketik di keyboard — Enter untuk menjawab', W / 2, 452);

  // Pesan / feedback.
  if (state.message) {
    ctx.fillStyle = state.messageKind === 'good' ? PALETTE.good
      : state.messageKind === 'bad' ? PALETTE.bad : PALETTE.text;
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(state.message, W / 2, 486);
  }

  // Tombol petunjuk ekstra (bayar poin).
  const hb = layout.hintButton;
  const canHint = !state.extraHint && state.score >= 15 && state.flash === 0;
  ctx.fillStyle = canHint ? PALETTE.accent : 'rgba(255,255,255,0.18)';
  roundRect(ctx, hb.x, hb.y, hb.w, hb.h, 10);
  ctx.fill();
  ctx.fillStyle = canHint ? PALETTE.ink : PALETTE.muted;
  ctx.font = 'bold 18px sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.extraHint ? 'Petunjuk sudah dipakai' : 'Petunjuk ekstra — 15 poin  (Shift+H)', hb.x + hb.w / 2, hb.y + hb.h / 2 + 1);

  drawMap(ctx, state);
}

function drawStart(ctx, state) {
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('PERMAINAN KATA • INDONESIA', W / 2, 92);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText('KATA NUSANTARA', W / 2, 178);
  ctx.fillStyle = PALETTE.sand;
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('Susun hurufnya, buka petanya!', W / 2, 224);

  // Panel cara main 3 baris.
  const px = W / 2 - 330;
  const py = 268;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, px, py, 660, 168, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.text;
  ctx.font = '21px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('1.  Susun huruf acak jadi kata Indonesia — klik huruf atau ketik.', px + 28, py + 40);
  ctx.fillText('2.  Kata benar = 1 keping Peta Nusantara terbuka; streak = pengali skor.', px + 28, py + 84);
  ctx.fillText('3.  3 nyawa. Petunjuk ekstra bayar 15 poin. Tiap 5 ronde: RONDE BONUS x2.', px + 28, py + 128);

  // Contoh tile mini.
  const demo = ['R', 'E', 'N', 'D', 'A', 'N', 'G'];
  const dw = 52;
  const dx0 = W / 2 - (demo.length * (dw + 8)) / 2;
  demo.forEach((ch, i) => {
    ctx.fillStyle = PALETTE.tile;
    roundRect(ctx, dx0 + i * (dw + 8), 462, dw, dw, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.tileText;
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ch, dx0 + i * (dw + 8) + dw / 2, 462 + dw / 2 + 1);
  });
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '16px sans-serif';
  ctx.fillText('Contoh: RENDANG — daging santan pedas dari Minang', W / 2, 540);

  const sb = { x: W / 2 - 170, y: 566, w: 340, h: 60 };
  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, sb.x, sb.y, sb.w, sb.h, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('MULAI MAIN  (Spasi)', W / 2, sb.y + sb.h / 2 + 1);
}

function drawOver(ctx, state) {
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.bad;
  ctx.font = 'bold 72px sans-serif';
  ctx.fillText('GAME OVER', W / 2, 168);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('SKOR AKHIR', W / 2, 228);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 96px sans-serif';
  ctx.fillText(String(state.score), W / 2, 316);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(
    `${state.wordsSolved} kata terpecahkan  •  Streak terbaik ${state.bestStreak}  •  Peta ${state.islands}/12 terbuka`,
    W / 2, 372,
  );
  ctx.fillStyle = PALETTE.text;
  ctx.font = '20px sans-serif';
  ctx.fillText(
    state.islands >= 12
      ? 'Peta Nusantara lengkap — kamu penjelajah kata sejati!'
      : state.islands >= 6
        ? 'Setengah Nusantara sudah terbuka — main lagi untuk melengkapinya!'
        : 'Nusantara menantimu — susun lagi kata-katanya!',
    W / 2, 414,
  );
  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, W / 2 - 170, 452, 340, 60, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 24px sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('MAIN LAGI  (R)', W / 2, 452 + 31);
  drawMap(ctx, state);
}

export function render(ctx, state) {
  ctx.clearRect(0, 0, W, H);
  drawSky(ctx, state);
  const layout = computeLayout(state);
  if (state.screen === 'start') drawStart(ctx, state);
  else if (state.screen === 'over') drawOver(ctx, state);
  else drawPlay(ctx, state, layout);
  return layout;
}
