// 3D 홍수 세계 — 땅 모양·물결·방주 위치·카메라를 계산하는 순수 함수들.
// 시간표·수위·비·바람은 2D 판(flood/data.ts)과 같은 것을 쓴다. 땅 높이는 CPU 에서 한 번 계산해
// 정점에 박고, 방주가 산에 닿는 판정도 같은 함수로 한다(그림과 판정이 어긋나지 않게).
import {
  ARARAT_X, ARK_START_X, LIGHTNING, MAX_WATER, arkXAt, cloudAt, dayAt, rainAt, waterLevel, windAt,
} from '../flood/data';

// ── 잡음 ──
const hash2 = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const vnoise = (x: number, y: number) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
export const fbm = (x: number, y: number, oct = 5) => {
  let s = 0;
  let amp = 0.5;
  let f = 1;
  for (let i = 0; i < oct; i++) {
    s += amp * vnoise(x * f, y * f);
    f *= 2.03;
    amp *= 0.5;
  }
  return s;
};
const ridged = (x: number, y: number) => {
  let s = 0;
  let amp = 0.5;
  let f = 1;
  for (let i = 0; i < 5; i++) {
    s += amp * (1 - Math.abs(vnoise(x * f, y * f) * 2 - 1)) ** 2;
    f *= 2.1;
    amp *= 0.5;
  }
  return s;
};
const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// ── 땅 ──
export const ARARAT = { x: 40, z: -30 };
export const ARK_START = { x: -40, z: 20 };
// [x, z, 높이, 반경, 평평한 꼭대기 반경]
const MOUNTAINS: [number, number, number, number, number][] = [
  [ARARAT.x, ARARAT.z, 100, 75, 11],
  [2, -82, 90, 60, 0], [88, -74, 93, 58, 0], [-95, -150, 78, 95, 0], [165, -170, 86, 95, 0],
  [-210, -60, 62, 95, 0], [230, 0, 55, 85, 0], [-20, -420, 120, 200, 0], [300, -380, 110, 180, 0], [-330, -330, 100, 170, 0],
];
export const terrainH = (x: number, z: number): number => {
  let h = 2 + 1.6 * fbm(x * 0.012, z * 0.012);
  for (const [cx, cz, mh, r, plat] of MOUNTAINS) {
    const d = Math.hypot(x - cx, z - cz);
    if (d > r) continue;
    const fall = (1 - smoothstep(plat, r, d)) ** 1.5;
    const rough = smoothstep(plat, plat + 18, d); // 꼭대기는 고르게(방주가 앉을 자리)
    // 능선(굵은 것 + 잔 것) — 매끈한 원뿔이 아니라 바위산으로
    const ridge = ridged(x * 0.022 + cx, z * 0.022 + cz) - 0.45;
    const detail = fbm(x * 0.12 + cz, z * 0.12 + cx, 4) - 0.5;
    const m = mh * fall + rough * fall * (mh * 0.34 * ridge + mh * 0.06 * detail);
    h = Math.max(h, m);
  }
  return h;
};

// ── 방주(300×50×30 규빗, 1규빗 = 0.1) ──
export const ARK = { len: 30, wid: 5, hgt: 3, draft: 1.5 };
/** 방주 바닥이 닿는 가장 높은 땅(발자국 아홉 점) */
export const groundUnderArk = (x: number, z: number, heading = 0) => {
  let m = -Infinity;
  const c = Math.cos(heading);
  const s = Math.sin(heading);
  for (const a of [-0.5, 0, 0.5]) for (const b of [-0.5, 0, 0.5]) {
    const lx = a * ARK.len;
    const lz = b * ARK.wid;
    m = Math.max(m, terrainH(x + lx * c - lz * s, z + lx * s + lz * c));
  }
  return m;
};
export const PEAK_TOP = groundUnderArk(ARARAT.x, ARARAT.z);
/** 2D 수위(px) → 3D 수위. 최고 수위 = 아라랏 꼭대기 + 15규빗(7:20) */
export const level3d = (day: number) => {
  const w = waterLevel(day);
  return w <= 0 ? -20 : (w / MAX_WATER) * (PEAK_TOP + ARK.draft);
};

// ── 물결(정점 셰이더와 똑같은 식 — 방주가 그 위에 뜬다) ──
export const WAVES: { dir: [number, number]; len: number; amp: number }[] = [
  { dir: [1, 0.3], len: 26, amp: 1.0 },
  { dir: [0.6, 1], len: 15, amp: 0.55 },
  { dir: [-0.45, 1], len: 8, amp: 0.3 },
  { dir: [1, -0.7], len: 4.5, amp: 0.14 },
];
const WV = WAVES.map((w) => {
  const n = Math.hypot(w.dir[0], w.dir[1]);
  const k = (Math.PI * 2) / w.len;
  return { dx: w.dir[0] / n, dz: w.dir[1] / n, k, omega: Math.sqrt(9.8 * k) * 0.7, amp: w.amp };
});
export const WAVE_UNIFORM = WV.map((w) => [w.dx, w.dz, w.k, w.omega] as [number, number, number, number]);
export const WAVE_AMPS = WV.map((w) => w.amp);
/** 바다의 거칠기(비·바람에 따라) */
export const seaState = (day: number) => 0.18 + 0.9 * rainAt(day) + 0.8 * windAt(day);
export const waveHeight = (x: number, z: number, t: number, state: number) => {
  let h = 0;
  for (const w of WV) h += w.amp * state * Math.sin(w.k * (w.dx * x + w.dz * z) - w.omega * t);
  return h;
};

// ── 방주 위치 ──
export type ArkPose = { x: number; y: number; z: number; pitch: number; roll: number; yaw: number };
export const arkPose = (frame: number): ArkPose => {
  const day = dayAt(frame);
  const t = frame / 30;
  const p = (arkXAt(day) - ARK_START_X) / (ARARAT_X - ARK_START_X); // 0 → 1(떠돌다 아라랏)
  const x = ARK_START.x + (ARARAT.x - ARK_START.x) * p;
  const z = ARK_START.z + (ARARAT.z - ARK_START.z) * p + Math.sin(p * Math.PI * 2) * 25 * (1 - p);
  const yaw = 0.35 * Math.sin(p * Math.PI * 1.5) * (1 - p);
  const L = level3d(day);
  const st = seaState(day);
  const surf = (dx: number, dz: number) => L + waveHeight(x + dx, z + dz, t, st);
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const bow = surf(cy * 12, sy * 12);
  const stern = surf(-cy * 12, -sy * 12);
  const port = surf(-sy * 2.5, cy * 2.5);
  const star = surf(sy * 2.5, -cy * 2.5);
  let y = (bow + stern + port + star) / 4 - ARK.draft;
  let pitch = Math.atan2(bow - stern, 24) * 0.8;
  let roll = Math.atan2(port - star, 5) * 0.5;
  const grounded = day < 20 || day >= 150;
  if (grounded) {
    const g = groundUnderArk(x, z, yaw);
    if (y <= g + 0.05) {
      y = g;
      pitch = 0;
      roll = 0;
    }
  }
  return { x, y, z, pitch, roll, yaw };
};

// ── 하늘·빛 ──
export const weather = (frame: number) => {
  const day = dayAt(frame);
  const flash = Math.max(0, ...LIGHTNING.map((f) => (frame >= f && frame < f + 8 ? 1 - (frame - f) / 8 : 0)));
  const clear = smoothstep(290, 370, day);
  return { day, cloud: cloudAt(day), rain: rainAt(day), wind: windAt(day), flash, clear };
};

// ── 카메라(구간마다 「방주를 따라감」 또는 「고정 위치」) ──
type Shot = { f: number; follow: boolean; pos: [number, number, number]; look: [number, number, number] };
const SHOTS: Shot[] = [
  { f: 0, follow: true, pos: [-55, 14, 60], look: [0, 3, 0] },
  { f: 180, follow: true, pos: [-38, 9, 42], look: [0, 3, 0] },
  { f: 660, follow: true, pos: [-50, 14, 52], look: [0, 2, 0] },
  { f: 1000, follow: true, pos: [-75, 30, 95], look: [0, 2, 0] },
  { f: 1140, follow: true, pos: [-32, 8, 40], look: [0, 2, 0] },
  { f: 1380, follow: false, pos: [-130, 150, 170], look: [ARARAT.x, 92, ARARAT.z] },
  { f: 1500, follow: true, pos: [-30, 12, 42], look: [0, 6, 0] },
  { f: 1860, follow: true, pos: [-40, 18, 55], look: [0, 4, 0] },
  { f: 2040, follow: false, pos: [-160, 140, 200], look: [ARARAT.x, 85, ARARAT.z] },
  { f: 2340, follow: false, pos: [-200, 150, 260], look: [ARARAT.x, 110, ARARAT.z - 40] },
];
const evalShot = (s: Shot, frame: number) => {
  if (!s.follow) return { pos: s.pos, look: s.look };
  const a = arkPose(frame);
  return {
    pos: [a.x + s.pos[0], a.y + s.pos[1], a.z + s.pos[2]] as [number, number, number],
    look: [a.x + s.look[0], a.y + s.look[1], a.z + s.look[2]] as [number, number, number],
  };
};
export const cameraAt = (frame: number) => {
  let k = SHOTS.length - 2;
  for (let i = 0; i < SHOTS.length - 1; i++) if (frame < SHOTS[i + 1].f) { k = i; break; }
  const a = SHOTS[k];
  const b = SHOTS[k + 1];
  const t = smoothstep(0, 1, (frame - a.f) / (b.f - a.f));
  const A = evalShot(a, frame);
  const B = evalShot(b, frame);
  const lerp = (u: number[], v: number[]) => u.map((x, i) => x + (v[i] - x) * t) as [number, number, number];
  const pos = lerp(A.pos, B.pos);
  // 카메라가 땅·물 속으로 들어가지 않게
  pos[1] = Math.max(pos[1], terrainH(pos[0], pos[2]) + 4, level3d(dayAt(frame)) + 3);
  return { pos, look: lerp(A.look, B.look) };
};
