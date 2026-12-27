import { getCell } from './game';
import type { Special } from './game';

export type Pt = [number, number];
interface RouteSpec { from: number; points: Pt[]; up: boolean }
const center = (n: number): Pt => { const c = getCell(n); return [c.x + c.width / 2, c.y + c.height / 2]; };
const P = (x: number, y: number): Pt => [x, y];

/**
 * Aliran dimulai dari titik asal (from) dan berujung di nosel roket / batu meteor di sisi baris tujuan.
 * Segmen terakhir vertikal di sela kolom (x kelipatan 100) supaya arah ke tujuan jelas tanpa menutup angka.
 */
const SPECS: RouteSpec[] = [
  // Roket: dari titik asal mengalir ke roket di samping baris tujuan
  { from: 85, up: true, points: [center(85), P(346, 30), P(210, 52), P(100, 76), P(100, 38)] },
  { from: 50, up: true, points: [center(50), P(914, 124), P(784, 88), P(620, 110), P(500, 134), P(500, 102)] },
  { from: -5, up: true, points: [center(-5), P(476, 348), P(498, 322), P(500, 294)] },
  { from: -31, up: true, points: [center(-31), P(930, 454), P(900, 454), P(900, 430)] },
  { from: -45, up: true, points: [center(-45), P(488, 482), P(500, 480), P(500, 456)] },
  // Meteor: batu di samping tujuan menghadap arah jatuh, api oranye mengalir dari titik asal
  { from: 95, up: false, points: [center(95), P(580, 28), P(602, 50), P(602, 80), P(600, 80)] },
  { from: 66, up: false, points: [center(66), P(518, 122), P(496, 150), P(500, 176)] },
  { from: 35, up: false, points: [center(35), P(586, 220), P(604, 244), P(600, 272)] },
  { from: 10, up: false, points: [center(10), P(792, 314), P(594, 336), P(410, 352), P(294, 366), P(228, 375), P(200, 381)] },
  { from: -6, up: false, points: [center(-6), P(588, 394), P(602, 414), P(600, 434)] },
  { from: -56, up: false, points: [center(-56), P(416, 520), P(398, 544), P(400, 566)] },
  { from: -70, up: false, points: [center(-70), P(916, 548), P(898, 572), P(900, 592)] },
];

function beziers(pts: Pt[]): [Pt, Pt, Pt, Pt][] {
  const p = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))], out: [Pt, Pt, Pt, Pt][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = p(i - 1), p1 = p(i), p2 = p(i + 1), p3 = p(i + 2);
    out.push([p1, [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6], p2]);
  }
  return out;
}
function at(b: [Pt, Pt, Pt, Pt], t: number): Pt {
  const [p0, p1, p2, p3] = b, mt = 1 - t;
  return [mt * mt * mt * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t * t * t * p3[0], mt * mt * mt * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t * t * t * p3[1]];
}
/** Sampel dengan jarak tempuh merata sepanjang kurva (arc-length parameterization). */
function sample(pts: Pt[], count = 160): Pt[] {
  const dense: Pt[] = []; beziers(pts).forEach(b => { for (let i = 0; i < 120; i++) dense.push(at(b, i / 120)); });
  dense.push(pts[pts.length - 1]);
  const cum = [0]; for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  const total = cum[cum.length - 1], out: Pt[] = []; let j = 0;
  for (let k = 0; k <= count; k++) {
    const d = total * k / count; while (j < cum.length - 2 && cum[j + 1] < d) j++;
    const seg = cum[j + 1] - cum[j] || 1, f = (d - cum[j]) / seg;
    out.push([dense[j][0] + (dense[j + 1][0] - dense[j][0]) * f, dense[j][1] + (dense[j + 1][1] - dense[j][1]) * f]);
  }
  return out;
}

function ribbon(pts: Pt[], half: number, wavy: number, phase: number, kind: 'outer' | 'body' | 'inner' | 'core'): string {
  const l: Pt[] = [], r: Pt[] = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], c = pts[Math.min(n - 1, i + 1)], dx = c[0] - a[0], dy = c[1] - a[1], len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
    const u = i / (n - 1);
    // Membesar dari ujung asap lalu membara menjelang kendaraan
    const base = 0.26 + 0.74 * Math.pow(u, 0.78);
    const wl = kind === 'core' ? wavy * .4 : wavy, wr = kind === 'core' ? wavy * .4 : wavy;
    const waveL = 1 + wl * Math.sin(u * 23 + phase), waveR = 1 + wr * Math.sin(u * 23 + phase + 2.2);
    const envEnd = u > 0.93 ? 1 - (u - 0.93) * 5 : 1;
    const wl2 = Math.max(0.4, half * base * waveL * envEnd), wr2 = Math.max(0.4, half * base * waveR * envEnd), s = pts[i];
    l.push([s[0] + nx * wl2, s[1] + ny * wl2]); r.push([s[0] - nx * wr2, s[1] - ny * wr2]);
  }
  return 'M' + l.map(p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L') + 'L' + r.reverse().map(p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L') + 'Z';
}

export interface TrailShape { from: number; to: number; type: Special['type']; label: Pt; start: Pt; end: Pt; outer: string; body: string; inner: string; core: string; anchor: Pt; deg: number; iconSize: number; dirAngle: number }

/** Label ringkas di sela kolom tepat di sebelah kotak asalnya. */
function placeLabels(): Record<number, Pt> {
  const forbidden = [{ p: [500, 344] as Pt, w: 170, h: 46 }]; // angka 0 di bilah tengah
  SPECS.forEach(sp => { const end = sp.points[sp.points.length - 1]; forbidden.push({ p: end, w: 44, h: 46 }); });
  const out: Record<number, Pt> = {};
  for (const sp of SPECS) {
    const c = center(sp.from), cy = c[1], cx = c[0];
    const gutterLeft = cx - 50, gutterRight = cx + 50;
    const orderY = [0, 22, -22, 40, -40, 56, -56];
    let chosen: Pt | null = null;
    for (const gx of [gutterRight, gutterLeft]) for (const dy of orderY) {
      const cand = P(gx, cy + dy);
      if (forbidden.every(o => Math.abs(cand[0] - o.p[0]) >= (54 + o.w) / 2 || Math.abs(cand[1] - o.p[1]) >= (24 + o.h) / 2)) { chosen = cand; break; }
    }
    if (!chosen) chosen = P(gutterLeft, cy);
    out[sp.from] = chosen; forbidden.push({ p: chosen, w: 54, h: 24 });
  }
  return out;
}

export function makeTrails(specials: Special[]): TrailShape[] {
  const labels = placeLabels();
  return specials.map(s => {
    const spec = SPECS.find(x => x.from === s.from)!, pts = sample(spec.points);
    const length = pts.reduce((acc, p, i) => i ? acc + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0);
    const scale = Math.max(.88, Math.min(1.25, Math.sqrt(length / 240)));
    const anchor = pts[pts.length - 1], prev = pts[Math.max(0, pts.length - 1 - Math.round(22 * (pts.length - 1) / Math.max(1, length)))], dirAngle = Math.atan2(anchor[1] - prev[1], anchor[0] - prev[0]) * 180 / Math.PI;
    const deg = s.type === 'rocket' ? dirAngle + 42.5 : dirAngle - 135.8;
    return {
      from: s.from, to: s.to, type: s.type, label: labels[s.from], start: pts[0], end: anchor, points: spec.points,
      outer: ribbon(pts, 23 * scale, .08, s.from, 'outer'),
      body: ribbon(pts, 14 * scale, .2, s.from + 2, 'body'),
      inner: ribbon(pts, 7.6 * scale, .24, s.from + 4, 'inner'),
      core: ribbon(pts, 2.8 * scale, .12, s.from + 6, 'core'),
      anchor, deg, iconSize: s.type === 'rocket' ? 50 : 48, dirAngle,
    };
  });
}
