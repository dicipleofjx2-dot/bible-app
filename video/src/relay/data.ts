// 증언 릴레이(쇼츠, 세로) — 창조 이야기가 아담 → 므두셀라 → 노아로 건너간다.
// 연도는 창세기 5장 숫자를 더한 계산(genesis5/data.ts 를 그대로 쓴다).
import { FLOOD_YEAR, PEOPLE } from '../genesis5/data';

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const ADAM = 0;
export const METHUSELAH = 7;
export const NOAH = 9;
export const CHAIN = [ADAM, METHUSELAH, NOAH] as const;

const P = (i: number) => PEOPLE[i];
export const deathOf = (i: number) => P(i).birth + P(i).life;
/** 두 사람이 함께 산 햇수 구간 */
export const overlap = (a: number, b: number): [number, number] => [
  Math.max(P(a).birth, P(b).birth),
  Math.min(deathOf(a), deathOf(b)),
];
export const OV1 = overlap(ADAM, METHUSELAH); // 687–930 (243년)
export const OV2 = overlap(METHUSELAH, NOAH); // 1056–1656 (600년)
export const JUMP1 = 820; // 이 해에 아담 → 므두셀라
export const JUMP2 = 1350; // 이 해에 므두셀라 → 노아

// 재생 막대(창조 후 연도) — 같은 해를 두 번 적으면 그 해에 멈춘다(건네주는 순간)
const KEYS: [frame: number, year: number][] = [
  [0, 0], [75, 0],
  [255, JUMP1], [315, JUMP1],
  [480, JUMP2], [540, JUMP2],
  [690, 2006],
];
export const HOOK_END = 75;
export const JUMPS = [{ from: ADAM, to: METHUSELAH, f0: 255, f1: 315 }, { from: METHUSELAH, to: NOAH, f0: 480, f1: 540 }];
export const FINALE = 700;
export const TOTAL = 930;
export { FLOOD_YEAR, PEOPLE };

export const yearAt = (frame: number): number => {
  if (frame <= KEYS[0][0]) return KEYS[0][1];
  for (let k = 1; k < KEYS.length; k++) {
    const [f1, y1] = KEYS[k];
    if (frame <= f1) {
      const [f0, y0] = KEYS[k - 1];
      const t = (frame - f0) / (f1 - f0);
      return y0 + (y1 - y0) * t;
    }
  }
  return KEYS[KEYS.length - 1][1];
};
export const frameOfYear = (year: number): number => {
  for (let k = 1; k < KEYS.length; k++) {
    const [f0, y0] = KEYS[k - 1];
    const [f1, y1] = KEYS[k];
    if (y1 > y0 && year >= y0 && year <= y1) return f0 + ((year - y0) / (y1 - y0)) * (f1 - f0);
  }
  return KEYS[KEYS.length - 1][0];
};
/** 지금 이야기를 가진 사람 */
export const holderAt = (frame: number) => (frame < JUMPS[0].f1 ? ADAM : frame < JUMPS[1].f1 ? METHUSELAH : NOAH);
