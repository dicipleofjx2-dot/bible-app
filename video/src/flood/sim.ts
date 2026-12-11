// 물결 시뮬레이션 — 1차원 파동 방정식(감쇠 포함) + 빗방울 충격 + 바람 + 방주 부력.
// Remotion 은 프레임을 순서 없이 여러 탭에서 그리므로, 처음 한 번 전 구간을 계산해 두고 프레임마다 꺼내 쓴다.
import {
  ARK_LEN, DRAFT, NX, TERRAIN, TOTAL, arkXAt, dayAt, fountainAt, hullMax, rainAt, waterLevel, windAt,
} from './data';

export type ArkState = { x: number; y: number; angle: number }; // y = 바닥 높이(px)
export type Sim = { waves: Float32Array[]; ark: ArkState[] };

const SUB = 3; // 프레임당 계산 횟수
const C2 = 0.22; // 파속² (안정 조건 < 0.5)
const DAMP = 0.035;
const RESTORE = 0.0015;

let cached: Sim | null = null;

export const getSim = (): Sim => {
  if (cached) return cached;
  let seed = 7;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const u = new Float64Array(NX);
  const v = new Float64Array(NX);
  const waves: Float32Array[] = [];
  const ark: ArkState[] = [];
  let ay = hullMax(arkXAt(-7));
  let avy = 0;
  let ang = 0;
  let angV = 0;
  let t = 0;

  for (let f = 0; f < TOTAL; f++) {
    for (let s = 0; s < SUB; s++) {
      const d = dayAt(f + s / SUB);
      const W = waterLevel(d);
      const rain = rainAt(d);
      const wind = windAt(d);
      const fount = fountainAt(d);
      t++;
      // 힘
      for (let i = 0; i < NX; i++) {
        if (W <= TERRAIN[i] + 1) { u[i] = 0; v[i] = 0; continue; }
        const l = i > 0 && W > TERRAIN[i - 1] + 1 ? u[i - 1] : u[i];
        const r = i < NX - 1 && W > TERRAIN[i + 1] + 1 ? u[i + 1] : u[i];
        v[i] += C2 * (l - 2 * u[i] + r) - DAMP * v[i] - RESTORE * u[i];
        v[i] += (wind * 0.03 + 0.006) * Math.sin(i * 0.22 - t * 0.09); // 바람이 미는 너울(+ 늘 있는 잔물결)
      }
      // 빗방울 충격
      const drops = Math.floor(rain * 6 + rnd());
      for (let k = 0; k < drops; k++) {
        const i = Math.floor(rnd() * NX);
        if (W > TERRAIN[i] + 1) v[i] -= 0.9 * rnd();
      }
      // 깊음의 샘: 몇 곳에서 아래로부터 솟음
      if (fount > 0) for (const i of [40, 95, 170, 215]) if (W > TERRAIN[i] + 1) v[i] += fount * 1.6 * rnd();
      for (let i = 0; i < NX; i++) u[i] += v[i];

      // 방주
      const ax = arkXAt(d);
      const cellOf = (x: number) => Math.max(0, Math.min(NX - 1, Math.floor(x / (1920 / NX))));
      const surf = (x: number) => (W > TERRAIN[cellOf(x)] + 1 ? W + u[cellOf(x)] : -Infinity);
      const mid = surf(ax);
      const bow = surf(ax + ARK_LEN * 0.4);
      const stern = surf(ax - ARK_LEN * 0.4);
      const target = mid - DRAFT;
      const a = mid === -Infinity || ay > mid ? -0.35 : 0.06 * (target - ay);
      avy = (avy + a) * 0.9;
      ay += avy;
      // 땅에 닿기: 처음(물이 차기 전)과 150일 이후만 본다 — 그 사이엔 물이 산들보다 높아 방주가 걸리지 않는다
      if (d < 20 || d >= 150) {
        const g = hullMax(ax);
        if (ay < g) { ay = g; avy = Math.max(0, avy); }
      }
      const grounded = (d < 20 || d >= 150) && ay <= hullMax(ax) + 0.5;
      const tilt = grounded || !Number.isFinite(bow) || !Number.isFinite(stern) ? 0 : Math.atan2(bow - stern, ARK_LEN * 0.8);
      angV = (angV + 0.05 * (tilt - ang)) * 0.88;
      ang += angV;
      if (s === SUB - 1) {
        waves.push(Float32Array.from(u));
        ark.push({ x: ax, y: ay, angle: ang });
      }
    }
  }
  cached = { waves, ark };
  return cached;
};
