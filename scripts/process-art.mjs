// Mengubah gambar sumber di art/ (latar hijau) menjadi aset WebP transparan di src/assets/.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
await mkdir('src/assets/crew', { recursive: true }); await mkdir('artifacts', { recursive: true });

async function cutout(name, max = 900) {
  const { data, info } = await sharp(`art/${name}.png`).resize(max, max, { fit: 'inside' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const top = Math.max(data[i], data[i + 2]); const green = data[i + 1] - top;
    if (green > 0) { data[i + 3] = Math.round(255 * (1 - Math.min(1, Math.max(0, (green - 25) / 90)))); data[i + 1] = top; }
  }
  const raw = { width: info.width, height: info.height, channels: 4 };
  const trimmed = await sharp(data, { raw }).png().toBuffer();
  return sharp(trimmed).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 8 }).png().toBuffer();
}
const TARGETS = [null, { h: 356 }, { h: 138, v: .9 }, { h: 45, v: 1.2 }, { h: 272 }, { h: 24, v: 1.1 }, { h: 215, s: .12, v: 1.15 }, { h: 225, s: .35, v: .42 }, { h: 325, v: 1.1 }, { h: 184, v: 1.05 }];
const BLUE = 214;
function hsv(r, g, b) { const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b); let h = 0; if (d) h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, mx ? d / mx : 0, mx / 255]; }
function rgb(h, s, v) { const f = n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))); }; return [f(5), f(3), f(1)]; }
async function recolor(buffer, range, target) {
  const { data, info } = await sharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const t = target ?? { h: BLUE };
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const [h, s, v] = hsv(data[i], data[i + 1], data[i + 2]);
    if (h < range[0] || h > range[1] || s < .3 || v < .28) continue;
    const [r, g, b] = rgb(t.h, Math.min(1, s * (t.s ?? 1)), Math.min(1, v * (t.v ?? 1)));
    data[i] = r; data[i + 1] = g; data[i + 2] = b;
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}
const sheet = [];
async function save(buffer, file, height, quality = 84) { const out = await sharp(buffer).resize({ height }).webp({ quality }).toBuffer(); await sharp(out).toFile(`src/assets/${file}.webp`); sheet.push(out); }

for (const [name, h] of [['boy', 420], ['girl', 420], ['rocket', 260], ['meteor', 260], ['logo', 300], ['dish', 340]]) await save(await cutout(name), name, h);
await sharp('art/space.jpg').resize(1672).webp({ quality: 74 }).toFile('src/assets/space.webp');
for (const g of ['boy', 'girl']) {
  const token = await cutout(`token-${g}`, 700), mascot = await cutout(g);
  const m = await sharp(mascot).metadata();
  for (let c = 0; c < 10; c++) {
    await save(await recolor(token, [185, 255], TARGETS[c]), `crew/token-${g}-${c}`, 240, 78);
    const face = await recolor(mascot, g === 'boy' ? [185, 255] : [292, 344], g === 'girl' && c === 8 ? { h: 325 } : TARGETS[c]);
    await save(await sharp(face).resize(m.width, m.height).png().toBuffer(), `crew/face-${g}-${c}`, 190, 78);
  }
}
const items = []; let i = 0;
for (const b of sheet) { items.push({ input: await sharp(b).resize(170, 170, { fit: 'contain', background: '#0000' }).png().toBuffer(), left: (i % 8) * 175, top: Math.floor(i / 8) * 175 }); i++; }
await sharp({ create: { width: 1400, height: 175 * Math.ceil(i / 8), channels: 3, background: '#446' } }).composite(items).jpeg().toFile('artifacts/sheet.jpg');
