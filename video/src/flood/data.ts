// 노아 홍수 370일 — 창세기 7~8장의 날짜를 그대로 시간표로 쓴다.
// 0일째 = 노아 600세 2월 17일(7:11). 한 달은 30일로 센다(7:11 과 8:4 사이가 정확히 150일 — 7:24 와 맞는다).
// 영상·물리 시뮬레이션·음향이 모두 이 파일 하나를 본다.

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

// ── 날 ↔ 프레임(구간마다 속도가 다르다. 같은 날을 두 번 적으면 그 날에 머문다) ──
const KEYS: [frame: number, day: number][] = [
  [0, -7], [90, -7], // 제목
  [180, 0], // 7일 기다림(7:4,10)
  [660, 40], // 40일 비(7:12)
  [1020, 150], // 150일 넘침(7:24)
  [1140, 150], // 아라랏에 머묾(8:4) — 잠시 멈춘다
  [1380, 224], // 봉우리가 보임(8:5)
  [1500, 264], // 까마귀(8:6-7)
  [1740, 285], // 비둘기 세 번(8:8-12)
  [1860, 314], // 물이 걷힘(8:13)
  [2040, 370], // 땅이 마름(8:14)
  [2340, 370], // 무지개(9:13)
];
export const TOTAL = KEYS[KEYS.length - 1][0];

export const dayAt = (frame: number): number => {
  if (frame <= KEYS[0][0]) return KEYS[0][1];
  for (let k = 1; k < KEYS.length; k++) {
    const [f1, d1] = KEYS[k];
    if (frame <= f1) {
      const [f0, d0] = KEYS[k - 1];
      return d0 + ((d1 - d0) * (frame - f0)) / (f1 - f0);
    }
  }
  return KEYS[KEYS.length - 1][1];
};
/** 그 날이 처음 되는 프레임 */
export const frameOfDay = (day: number): number => {
  for (let k = 1; k < KEYS.length; k++) {
    const [f0, d0] = KEYS[k - 1];
    const [f1, d1] = KEYS[k];
    if (day >= d0 && day <= d1 && d1 > d0) return f0 + ((day - d0) / (d1 - d0)) * (f1 - f0);
  }
  return day <= KEYS[0][1] ? 0 : TOTAL;
};

/** 노아의 나이 기준 날짜(30일 달) */
export const dateOf = (day: number) => {
  const total = 30 + 16 + Math.floor(day); // 600년 2월 17일 = 그 해 46번째 날(0부터)
  return { year: 600 + Math.floor(total / 360), month: Math.floor((total % 360) / 30) + 1, date: (total % 30) + 1 };
};

// ── 땅 모양(높이 px, 화면 아래 GROUND_Y 가 0) ──
export const GROUND_Y = 960;
export const CELL = 8;
export const NX = WIDTH / CELL; // 240칸
// 봉우리는 폭이 정해진 언덕(골짜기가 평평하게 남아 방주가 땅에 놓일 자리가 있다)
const PEAKS: [x: number, h: number, w: number][] = [
  [150, 350, 200], [430, 400, 150], [1060, 520, 140], [1180, 560, 170], [1310, 540, 150], [1620, 430, 220], [1850, 330, 170],
];
export const terrainAt = (x: number) =>
  18 + Math.max(0, ...PEAKS.map(([px, h, w]) => h * Math.max(0, 1 - ((x - px) / w) ** 2) ** 2)) +
  4 * Math.sin(x / 37) + 3 * Math.sin(x / 13 + 1);
export const TERRAIN = Float32Array.from({ length: NX }, (_, i) => terrainAt(i * CELL + CELL / 2));

// ── 방주(6:15 — 300×50×30 규빗). 그림 배율: 1규빗 ≈ 1.07px ──
export const ARK_LEN = 320; // 300규빗
export const ARK_H = 32; // 30규빗
export const DRAFT = 16; // 잠기는 깊이 ≈ 15규빗
export const ARK_START_X = 750; // 골짜기
export const ARARAT_X = 1180;
export const hullMax = (cx: number) => {
  let m = -Infinity;
  for (let x = cx - ARK_LEN / 2; x <= cx + ARK_LEN / 2; x += 2) m = Math.max(m, terrainAt(x));
  return m;
};
export const ARARAT_TOP = hullMax(ARARAT_X);
/** 물이 산 위로 15규빗(7:20) = 방주가 잠기는 깊이 — 물이 줄기 시작하면 곧바로 산에 닿는다 */
export const MAX_WATER = ARARAT_TOP + DRAFT;

const smooth = (t: number) => t * t * (3 - 2 * t);
const seg = (d: number, d0: number, d1: number, v0: number, v1: number) =>
  v0 + (v1 - v0) * smooth(Math.min(1, Math.max(0, (d - d0) / (d1 - d0))));

/** 평균 수위(px). 없으면 0 */
export const waterLevel = (d: number): number => {
  if (d <= 0) return 0;
  if (d <= 40) return seg(d, 0, 40, 0, MAX_WATER - 30); // 40일 비, 물이 불어남(7:17-18)
  if (d <= 110) return seg(d, 40, 110, MAX_WATER - 30, MAX_WATER); // 더욱 많아짐(7:19-20)
  if (d <= 150) return MAX_WATER; // 150일을 넘침(7:24)
  if (d <= 224) return seg(d, 150, 224, MAX_WATER - 1, ARARAT_TOP - 30); // 줄어듦 → 봉우리들(8:3-5)
  if (d <= 314) return seg(d, 224, 314, ARARAT_TOP - 30, 0); // 걷힘(8:13)
  return 0;
};
export const rainAt = (d: number) => (d < 0 || d > 40 ? 0 : Math.min(1, d / 1.5, (40 - d) / 1.5));
/** 깊음의 샘(7:11) — 처음에 솟고, 150일에 닫힘(8:2) */
export const fountainAt = (d: number) => (d < 0 || d > 150 ? 0 : Math.max(0, 1 - d / 20));
/** 하나님이 바람을 불게 하심(8:1) */
export const windAt = (d: number) => (d < 140 || d > 230 ? 0 : Math.min(1, (d - 140) / 8, (230 - d) / 20));
/** 구름: 비 오기 이레 전부터 모이고 비 그치면 걷힌다 */
export const cloudAt = (d: number) => (d < -7 ? 0 : d < 0 ? 0.35 + 0.65 * ((d + 7) / 7) : d < 40 ? 1 : Math.max(0, 1 - (d - 40) / 60));

/** 방주 가로 위치: 물 위를 떠돌다 150일에 아라랏 위 */
export const arkXAt = (d: number) => {
  if (d <= 16) return ARK_START_X;
  if (d >= 148) return ARARAT_X;
  const t = (d - 16) / (148 - 16);
  return ARK_START_X + (ARARAT_X - ARK_START_X) * smooth(t) + Math.sin(t * Math.PI * 3) * 70 * (1 - t);
};

/** 번개(비 오는 동안, 정해진 프레임 — 음향과 같이 쓴다) */
export const LIGHTNING = [215, 262, 341, 398, 470, 532, 601];

// ── 장면 사건 ──
export const DAYS = {
  raven: 264, // 40일 뒤(8:6)
  dove1: 271, // 날 수는 본문에 없음 — 7일로 둔다
  dove2: 278, // 7일 뒤, 올리브 잎(8:10-11)
  dove3: 285, // 또 7일 뒤, 돌아오지 않음(8:12)
};

export type Caption = { day: number; until: number; text: string; ref: string; note?: string };
export const CAPTIONS: Caption[] = [
  { day: -7, until: 0, text: '7일 뒤, 40일 밤낮 비가 내리리라', ref: '창 7:4, 7:10' },
  { day: 0, until: 12, text: '깊음의 샘들이 터지고 하늘의 창문들이 열렸다', ref: '창 7:11' },
  { day: 12, until: 40, text: '40일 동안 비가 쏟아지고, 물이 불어 방주가 떠올랐다', ref: '창 7:12, 7:17' },
  { day: 40, until: 140, text: '물이 높은 산들 위로 15규빗 — 150일 동안 땅에 넘쳤다', ref: '창 7:20, 7:24' },
  { day: 140, until: 150, text: '하나님이 노아를 기억하사 바람을 불게 하시니', ref: '창 8:1' },
  { day: 150, until: 151, text: '7월 17일 — 방주가 아라랏 산에 머물렀다', ref: '창 8:4' },
  { day: 151, until: 224, text: '물이 점점 줄어들었다', ref: '창 8:3, 8:5' },
  { day: 224, until: 264, text: '10월 1일 — 산들의 봉우리가 보였다', ref: '창 8:5' },
  { day: 264, until: 271, text: '40일 뒤 까마귀를 내보내니 물이 마를 때까지 왕래하였다', ref: '창 8:6-7' },
  { day: 271, until: 278, text: '비둘기가 발 붙일 곳을 찾지 못해 돌아왔다', ref: '창 8:8-9', note: '까마귀 뒤 첫 비둘기까지의 날 수는 본문에 없어 7일로 두었습니다' },
  { day: 278, until: 285, text: '7일 뒤 — 비둘기가 올리브 새 잎을 물고 왔다', ref: '창 8:10-11' },
  { day: 285, until: 314, text: '또 7일 뒤 — 비둘기가 다시 돌아오지 않았다', ref: '창 8:12' },
  { day: 314, until: 369, text: '601년 1월 1일 — 땅 위에서 물이 걷혔다', ref: '창 8:13' },
  { day: 369, until: 371, text: '2월 27일 — 땅이 말랐다. 방주에서 나오라', ref: '창 8:14-16' },
];
export const RAINBOW_FROM = 2100;
export const MARKS: [number, string][] = [[0, '비'], [40, '그침'], [150, '아라랏'], [224, '봉우리'], [264, '까마귀'], [278, '올리브'], [314, '걷힘'], [370, '마름']];
