// Ambil 4 screenshot deterministik (1280x720, JPEG) + uji playable 1 ronde.
// Pakai: node serve.ts --port 8080  (terminal lain) lalu: node shots.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const shots = JSON.parse(readFileSync('./shots.json', 'utf8'));
const browser = await chromium.launch({ executablePath: '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome' });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));

// --- Playtest: mainkan 1 ronde penuh sampai skor berubah ---
await page.goto('http://localhost:8080/', { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await page.keyboard.press('Space');
await page.waitForTimeout(400);
const answer = await page.evaluate(() => window.__game.answer());
const scoreBefore = await page.evaluate(() => window.__game.score());
await page.keyboard.type(answer, { delay: 40 });
await page.keyboard.press('Enter');
await page.waitForTimeout(400);
const scoreAfter = await page.evaluate(() => window.__game.score());
console.log(`PLAYTEST: jawaban "${answer}" skor ${scoreBefore} -> ${scoreAfter}`);
if (scoreAfter <= scoreBefore) {
  console.error('PLAYTEST GAGAL: skor tidak berubah');
  process.exitCode = 1;
}

// --- Screenshots ---
for (const shot of shots) {
  await page.goto(`http://localhost:8080/${shot.query}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `./screenshots/${shot.name}`, type: 'jpeg', quality: 82 });
  console.log(`shot: ${shot.name} ${shot.query}`);
}
console.log('console errors:', errors.length ? errors : 'tidak ada');
await browser.close();
