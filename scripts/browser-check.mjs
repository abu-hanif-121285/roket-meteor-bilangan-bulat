// Jalankan `npm run dev` dulu. Memainkan game sungguhan di browser dan menyimpan tangkapan layar ke artifacts/.
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const KEY = 'rocket-meteor-adventure-v1';
await mkdir('artifacts', { recursive: true });
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1672, height: 941 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
const load = () => page.goto(process.env.URL ?? 'http://127.0.0.1:5188', { waitUntil: 'networkidle' });
const saved = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)).game, KEY);
const patch = async change => { await page.evaluate(([k, c]) => { const s = JSON.parse(localStorage.getItem(k)); const { players = [], ...rest } = c; players.forEach((p, i) => Object.assign(s.game.players[i], p)); Object.assign(s.game, rest); localStorage.setItem(k, JSON.stringify(s)); }, [KEY, change]); await load(); };
const answer = async value => { await page.getByLabel('Jawaban matematika').fill(String(value)); await page.locator('.answer-button').click(); };
async function start(count) {
  await page.getByRole('button', { name: 'Mainkan Game' }).click();
  await page.getByRole('button', { name: String(count), exact: true }).click();
  await page.getByRole('button', { name: 'MULAI PERMAINAN', exact: true }).click();
  const confirm = page.getByRole('button', { name: 'YA, MULAI MISI BARU' });
  if (await confirm.count()) await confirm.click();
  const game = await saved();
  assert.equal(game.players.length, count); assert.ok(game.players.every(p => p.position === 0));
}

await load();
assert.equal(await page.locator('.cell').count(), 201);
await start(4);
await page.waitForTimeout(3700);
await page.screenshot({ path: 'artifacts/start.png' });
for (let turn = 0; turn < 6; turn++) {
  await page.locator('.draw-box').first().click();
  await page.locator('.draw-box').nth(1).click();
  await page.waitForFunction(() => !document.querySelector('.question input').disabled);
  const g = await saved(); const from = g.players[g.currentIndex].position;
  const expected = g.operation === '+' ? from + g.card : from - g.card;
  await answer(turn === 2 ? expected + 1 : expected);
  const after = await saved();
  assert.equal(after.result.correct, turn !== 2);
  if (turn === 2) { assert.equal(after.players[2].lives, 4); assert.equal(after.players[2].position, 0); await page.screenshot({ path: 'artifacts/wrong.png' }); }
  await page.locator('.answer-button').click();
  await page.getByRole('button', { name: 'MULAI GILIRAN' }).click();
}
const crew = [{ position: 5 }, { position: -20 }, { position: -1 }, { position: -55 }];
await patch({ players: crew, currentIndex: 0, stage: 'question', operation: '-', card: -5, result: null });
await page.waitForTimeout(400);
await page.screenshot({ path: 'artifacts/desktop.png' });
await answer(10);
await page.waitForTimeout(700);
await page.screenshot({ path: 'artifacts/meteor.png' });
await page.waitForTimeout(2200);
assert.equal((await saved()).players[0].position, -3);
// Uji roket -5 ke +15 secara nyata dari jawaban yang benar
await page.getByRole('button', { name: 'Giliran Berikutnya' }).click();
await page.getByRole('button', { name: 'MULAI GILIRAN' }).click();
await patch({ players: [{ position: 0 }], currentIndex: 0, stage: 'question', operation: '-', card: 5, result: null });
await answer(-5);
await page.waitForTimeout(600);
await page.screenshot({ path: 'artifacts/rocket.png' });
await page.waitForTimeout(2200);
assert.equal((await saved()).players[0].position, 15, 'Roket -5 harus membawa ke +15');
await page.setViewportSize({ width: 1366, height: 768 });
await page.waitForTimeout(400);
const box = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]);
console.log('Laptop 1366x768 ukuran halaman:', box);
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(600);
assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
await page.screenshot({ path: 'artifacts/mobile.png', fullPage: true });
await page.setViewportSize({ width: 1672, height: 941 });
await start(5); await start(10);
await patch({ players: Array.from({ length: 6 }, () => ({ position: 44 })) });
await page.screenshot({ path: 'artifacts/ten.png' });
await patch({ players: [{ position: 80 }], currentIndex: 0, stage: 'question', operation: '+', card: 5 });
await answer(85);
await page.waitForTimeout(3000);
await page.locator('.answer-button').click();
await page.waitForTimeout(400);
await page.screenshot({ path: 'artifacts/victory.png' });
assert.match(await page.locator('.victory-content h3').textContent(), /menaklukkan galaksi/);
await page.getByRole('button', { name: 'Tutup', exact: true }).click();
await page.getByRole('button', { name: 'Mainkan Game' }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: 'artifacts/setup.png' });
console.log('Error console:', errors);
await browser.close();
assert.equal(errors.length, 0);
