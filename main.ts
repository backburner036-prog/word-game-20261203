// Kata Nusantara — pembangun dossier untuk bounty make.fun.
//
// Skrip ini menyiapkan paket penyerahan: menyalin game beserta
// tangkapan layarnya ke folder keluaran, lalu meminta vendor
// merangkum semuanya menjadi satu berkas dossier.json.
//
// Dijalankan dengan Node 22 (type stripping bawaan), tanpa
// dependensi luar — hanya modul standar Node.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier, DossierError } from './vendor/makefun-game.ts';

// Batas-batas yang ditetapkan bounty. Ditulis sebagai konstanta
// bernama supaya angkanya mudah ditelusuri, bukan angka lepas.
const TEKS_MAKS_BYTE = 160 * 1024;
const TANGKAPAN_MAKS_JUMLAH = 4;
const TANGKAPAN_MAKS_BYTE = 256 * 1024;
const BERKAS_GAME_MAKS = 993;
const UKURAN_GAME_MAKS_BYTE = 48 * 1024 * 1024;
const PANJANG_JALUR_MAKS_BYTE = 1000;

const NAMA_BERKAS_DOSSIER = 'dossier.json';

function folderRepo(): string {
  return dirname(fileURLToPath(import.meta.url));
}

function folderKeluaran(): string {
  const dariLingkungan = process.env.MAKEFUN_OUTPUT_DIR;
  return resolve(dariLingkungan === undefined || dariLingkungan === '' ? '/output' : dariLingkungan);
}

function salinSatu(nama: string, asal: string, tujuan: string): void {
  const sumber = join(asal, nama);
  if (!existsSync(sumber)) {
    throw new Error(`folder ${nama}/ tidak ditemukan di repo`);
  }
  cpSync(sumber, join(tujuan, nama), { recursive: true });
}

function jalankan(): number {
  const repo = folderRepo();
  const keluaran = folderKeluaran();

  mkdirSync(keluaran, { recursive: true });
  salinSatu('game', repo, keluaran);
  salinSatu('screenshots', repo, keluaran);

  let dossier: Uint8Array;
  try {
    dossier = buildDossier(keluaran, {
      text_max_bytes: TEKS_MAKS_BYTE,
      screenshots: { max: TANGKAPAN_MAKS_JUMLAH, max_bytes: TANGKAPAN_MAKS_BYTE },
      game_max_files: BERKAS_GAME_MAKS,
      game_max_bytes: UKURAN_GAME_MAKS_BYTE,
      game_path_max_bytes: PANJANG_JALUR_MAKS_BYTE,
    });
  } catch (galat) {
    if (galat instanceof DossierError) {
      console.error(`dossier ditolak: ${galat.message}`);
      return 1;
    }
    throw galat;
  }

  const jalurDossier = join(keluaran, NAMA_BERKAS_DOSSIER);
  writeFileSync(jalurDossier, dossier);
  console.log(`dossier ditulis: ${jalurDossier} (${dossier.byteLength} byte)`);
  return 0;
}

process.exitCode = jalankan();
