// 창세기 5장 아담의 계보 — 영상과 음향이 같은 시간표를 쓴다(따로 두면 어긋난다).
// 연도는 「창조 후 N년」. 본문의 낳은 나이를 차례로 더한 계산값이다(마소라 본문 기준).

export type Person = {
  name: string;
  begat: number | null; // 다음 사람을 낳은 나이
  life: number; // 향년(에녹은 데려가심까지)
  birth: number; // 창조 후 연도(계산)
  caption: string;
  sub?: string;
  special?: 'enoch' | 'methuselah' | 'noah';
};

const RAW: Omit<Person, 'birth'>[] = [
  { name: '아담', begat: 130, life: 930, caption: '130세에 셋을 낳고, 930세를 살았다', sub: '창 5:3–5' },
  { name: '셋', begat: 105, life: 912, caption: '105세에 에노스를 낳고, 912세를 살았다', sub: '창 5:6–8' },
  { name: '에노스', begat: 90, life: 905, caption: '90세에 게난을 낳고, 905세를 살았다', sub: '창 5:9–11' },
  { name: '게난', begat: 70, life: 910, caption: '70세에 마할랄렐을 낳고, 910세를 살았다', sub: '창 5:12–14' },
  { name: '마할랄렐', begat: 65, life: 895, caption: '65세에 야렛을 낳고, 895세를 살았다', sub: '창 5:15–17' },
  { name: '야렛', begat: 162, life: 962, caption: '162세에 에녹을 낳고, 962세를 살았다', sub: '창 5:18–20' },
  {
    name: '에녹', begat: 65, life: 365, special: 'enoch',
    caption: '므두셀라를 낳은 후 300년을 하나님과 동행하다가',
    sub: '하나님이 데려가시므로 세상에 있지 아니하였더라 · 창 5:22–24',
  },
  {
    name: '므두셀라', begat: 187, life: 969, special: 'methuselah',
    caption: '969세 — 성경에서 가장 오래 산 사람',
    sub: '그가 죽은 해, 홍수가 났다(본문 숫자로 계산) · 창 5:25–27',
  },
  {
    name: '라멕', begat: 182, life: 777,
    caption: '182세에 노아를 낳고 「이 아들이 우리를 안위하리라」',
    sub: '아담이 세상을 떠날 때 라멕은 56세였다 · 창 5:28–31',
  },
  {
    name: '노아', begat: 500, life: 950, special: 'noah',
    caption: '500세에 셈·함·야벳을 낳고, 600세에 홍수가 났다',
    sub: '홍수 후 350년을 더 살아 950세 · 창 5:32, 7:6, 9:29',
  },
];

export const PEOPLE: Person[] = (() => {
  let year = 0;
  return RAW.map((p) => {
    const person = { ...p, birth: year };
    year += p.begat ?? 0;
    return person;
  });
})();

export const FLOOD_YEAR = PEOPLE[9].birth + 600; // 1656
export const MAX_YEAR = 2100;

// ── 시간표(30fps) ──────────────────────────────────────────
// 녹음(narration.json)이 있으면 그 길이만큼 장면이 늘어난다. 없으면 기본 길이.
import NARR from './narration.json';
export const FPS = 30;
export const NARRATION = NARR as { seconds: (number | null)[]; files: (string | null)[]; music: string | null };
const nf = (k: number) => (NARRATION.seconds[k] ? Math.ceil(NARRATION.seconds[k]! * FPS) : 0);
export const NARR_LEAD = { title: 15, seg: 10, finale: 20 }; // 장면 시작 후 말이 시작되는 프레임
const TAIL = 24; // 말이 끝난 뒤 숨 고르기

export const TITLE = Math.max(120, NARR_LEAD.title + nf(0) + TAIL);
const baseLen = (p: Person) => (p.special === 'noah' ? 270 : p.special ? 210 : 78);
const LENS = RAW.map((p, i) => Math.max(baseLen(p as Person), NARR_LEAD.seg + nf(i + 1) + TAIL));
export const segLen = (p: Person) => LENS[PEOPLE.indexOf(p)];
export const GROW = (p: Person) => (p.special ? 66 : 42); // 막대가 자라는 시간

export const SEG_START: number[] = (() => {
  let t = TITLE;
  return LENS.map((len) => {
    const s = t;
    t += len;
    return s;
  });
})();
export const CHART_END = SEG_START[9] + LENS[9];
export const FINALE = Math.max(360, NARR_LEAD.finale + nf(11) + 90);
export const TOTAL = CHART_END + FINALE;

/** 녹음 구간 [시작, 끝) 프레임 — 이때 배경음악을 줄인다 */
export const NARR_CLIPS: { file: string; from: number; frames: number }[] = NARRATION.files.flatMap((file, k) => {
  if (!file) return [];
  const from = k === 0 ? NARR_LEAD.title : k === 11 ? CHART_END + NARR_LEAD.finale : SEG_START[k - 1] + NARR_LEAD.seg;
  return [{ file, from, frames: nf(k) }];
});

// 장면 속 사건(절대 프레임)
export const EVT = {
  enochRise: SEG_START[6] + GROW(PEOPLE[6]) + 4, // 에녹이 들려 올라감
  floodPreview: SEG_START[7] + 140, // 므두셀라 끝 = 홍수 해 예고(점선)
  flood: SEG_START[9] + 110, // 홍수
  cards: [CHART_END + 20, CHART_END + 80, CHART_END + 140],
  resolve: CHART_END + 220,
} as const;
