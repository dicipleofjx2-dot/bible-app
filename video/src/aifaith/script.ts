// 「AI에게 물었다 — AI 시대, 신앙전수」 대본 = 영상 시간표의 유일한 출처.
// say: 녹음할 말(자막으로도 나간다) · kind: 화면 종류 · 나머지는 그 화면이 쓰는 값.
// 녹음을 넣으면(narration.json) 장면이 녹음 길이만큼 늘어난다.
import NARR from './narration.json';

export type Part = 0 | 1 | 2 | 3;
type Base = { id: string; part: Part; say: string; min?: number; img?: string };

export type Scene = Base &
  (
    | { kind: 'chat'; q: string; a: string }
    | { kind: 'title'; title: string; sub: string }
    | { kind: 'chapter'; no: string; title: string; icons?: string[] }
    | { kind: 'glitch'; head: string; foot: string }
    | { kind: 'network'; head: string; foot: string }
    | { kind: 'morph'; from: string; to: string[]; foot: string }
    | { kind: 'stamps'; head: string; items: { t: string; ok: boolean }[] }
    | { kind: 'bars'; head: string; down: [string, number][]; up: [string, number][] }
    | { kind: 'swap'; left: string[]; right: string[]; line: [string, string] }
    | { kind: 'book'; no: string; title: string }
    | { kind: 'point'; n: number; key: string; hook: string; verse: string; ref: string }
    | { kind: 'checklist'; head: string; items: [string, string][] }
    | { kind: 'growth'; stages: [string, string][] }
    | { kind: 'verse'; verse: string; ref: string; line: string }
    | { kind: 'outro'; title: string; sub: string }
  );

export const PARTS = ['', '1부 · 세상은 어떻게 바뀌나', '2부 · 성경에 다시 묻다', '3부 · 오늘 우리 집에서'];

export const SCENES: Scene[] = [
  {
    id: 'hook', part: 0, kind: 'chat',
    say: '요즘 아이들은 궁금한 게 생기면 AI에게 묻습니다. 그래서 저도 한번 물어봤습니다.',
    q: 'AI 시대에, 우리 아이들에게 믿음을 어떻게 물려줘야 할까?',
    a: '좋은 질문이에요. 먼저 세상이 어떻게 바뀌고 있는지부터 살펴볼게요.',
    min: 12,
  },
  { id: 'title', part: 0, kind: 'title', say: '', title: 'AI에게 물었다', sub: 'AI 시대, 신앙전수', min: 5 },
  {
    id: 'p1', part: 1, kind: 'chapter', no: '1부', title: '세상은 어떻게 바뀌나',
    icons: ['🏙️', '📚', '📝', '🏢', '🏭'], say: '먼저, 세상은 어떻게 바뀌고 있을까요?', min: 4.5,
  },
  {
    id: 'fake', part: 1, kind: 'glitch', img: 'af-portrait.png',
    head: '진짜일까, 가짜일까?', foot: '무엇을 말했나보다 「누가 말했나」',
    say: '첫째, 진짜와 가짜의 경계가 무너집니다. 사진도, 영상도, 목소리도 만들어 낼 수 있습니다. 이제는 무엇을 말했느냐보다, 누가 말했느냐가 중요해집니다.',
  },
  {
    id: 'lonely', part: 1, kind: 'network', head: '편리해질수록, 더 외로워진다', foot: '얼굴을 마주하는 공동체가 귀해진다',
    say: 'AI가 말벗이 되고 상담도 해 주는 시대. 편리하지만, 사람은 점점 더 외로워질 수 있습니다. 그래서 얼굴을 마주하는 공동체가 오히려 귀해집니다.',
  },
  {
    id: 'learn', part: 1, kind: 'morph', from: '외우기', to: ['묻기', '가려내기'], foot: '좋은 질문과 분별이 실력이 된다', img: 'af-classroom.png',
    say: '공부도 바뀝니다. 외우는 것은 AI가 대신합니다. 이제는 좋은 질문을 하고, 그 답이 맞는지 가려내는 힘이 실력이 됩니다.',
  },
  {
    id: 'exam', part: 1, kind: 'stamps', head: '시험도 바뀐다',
    items: [{ t: 'AI가 대신 쓰는 리포트', ok: false }, { t: '그 자리에서 말하기', ok: true }, { t: '손으로 쓰기', ok: true }, { t: '직접 해 보이기', ok: true }],
    say: '그래서 시험도 바뀝니다. AI가 대신 써 주는 리포트로는 실력을 알 수 없습니다. 그 자리에서 말하고, 손으로 쓰고, 직접 해 보이는 평가가 늘어날 것입니다.',
  },
  {
    id: 'work', part: 1, kind: 'bars', head: '일터의 무게중심이 옮겨 간다',
    down: [['자료 정리', 0.35], ['번역', 0.4], ['기초 코딩', 0.45]],
    up: [['사람을 돌보는 일', 0.9], ['손으로 하는 숙련 기술', 0.85], ['책임지는 일', 0.95]],
    say: '일터도 바뀝니다. 자료 정리, 번역, 기초 코딩 같은 일은 줄고, 사람을 돌보는 일, 손으로 하는 숙련 기술, 그리고 책임지는 일의 가치는 커집니다.',
  },
  {
    id: 'sum', part: 1, kind: 'swap',
    left: ['외우기', '정답 맞히기', '간판(학벌·자격증)'], right: ['묻고 분별하기', '돌보고 책임지기', '신뢰(성품)'],
    line: ['무엇을 아는가', '어떤 사람인가'],
    say: '정리하면, 무엇을 아느냐보다, 어떤 사람이냐가 중요한 시대가 옵니다.',
  },
  {
    id: 'turn', part: 1, kind: 'chat', q: '그럼… 믿음은요?',
    a: '저는 지식은 알려 드릴 수 있지만, 믿음을 대신 전해 드릴 수는 없어요.',
    say: '그래서 다시 물었습니다. 그럼 믿음은요? AI의 대답은 이랬습니다.', min: 11,
  },
  { id: 'p2', part: 2, kind: 'book', no: '2부', title: '성경에 다시 묻다', say: '그렇다면 이제, 성경에 물어볼 차례입니다.', min: 5 },
  {
    id: 'pt1', part: 2, kind: 'point', n: 1, key: '정체성', hook: '나는 쓸모 있나?', img: 'af-identity.png',
    verse: '하나님이 자기 형상 곧 하나님의 형상대로 사람을 창조하시되', ref: '창 1:27',
    say: '첫째, 정체성입니다. AI와 비교당하는 아이들은 묻습니다. 나는 쓸모 있나? 성경은 답합니다. 너는 하나님의 형상이다. 네 가치는 능력이 아니라 존재에서 온다.',
  },
  {
    id: 'pt2', part: 2, kind: 'point', n: 2, key: '분별력', hook: '이게 정말 맞을까?', img: 'af-discern.png',
    verse: '범사에 헤아려 좋은 것을 취하고', ref: '살전 5:21',
    say: '둘째, 분별력입니다. 답을 빨리 찾는 아이보다, 이게 정말 맞나 하고 묻는 아이로 키웁니다.',
  },
  {
    id: 'pt3', part: 2, kind: 'point', n: 3, key: '정직', hook: '들키지 않아도', img: 'af-honest.png',
    verse: '그런즉 거짓을 버리고 각각 그 이웃과 더불어 참된 것을 말하라', ref: '엡 4:25',
    say: '셋째, 정직입니다. 가짜를 쉽게 만드는 시대에, 들키지 않아도 하나님 앞에서 정직한 것. 그것이 가장 큰 실력입니다.',
  },
  {
    id: 'pt4', part: 2, kind: 'point', n: 4, key: '몸으로 배우기', hook: '화면 밖으로', img: 'af-hands.png',
    verse: '여호와 하나님이 그 사람을 이끌어 에덴 동산에 두어 그것을 경작하며 지키게 하시고', ref: '창 2:15',
    say: '넷째, 몸으로 하는 경험입니다. 손으로 쓰고, 흙을 만지고, 직접 섬기는 일. 몸으로 익힌 것은 누구도 대신해 줄 수 없습니다.',
  },
  {
    id: 'pt5', part: 2, kind: 'point', n: 5, key: '공동체', hook: 'AI 말벗보다 진짜 사람', img: 'af-church.png',
    verse: '모이기를 폐하는 어떤 사람들의 습관과 같이 하지 말고 오직 권하여', ref: '히 10:25',
    say: '다섯째, 공동체입니다. AI 말벗보다 진짜 사람과 부대끼며 자라게 합니다.',
  },
  {
    id: 'pt6', part: 2, kind: 'point', n: 6, key: '안식', hook: '멈출 줄 아는 아이', img: 'af-sabbath.png',
    verse: '안식일을 기억하여 거룩하게 지키라', ref: '출 20:8',
    say: '여섯째, 안식입니다. 언제나 연결된 시대일수록, 멈출 줄 아는 아이가 건강합니다.',
  },
  {
    id: 'pt7', part: 2, kind: 'point', n: 7, key: '소명', hook: '나를 어디에 쓰실까?', img: 'af-calling.png',
    verse: '그런즉 너희가 먹든지 마시든지 무엇을 하든지 다 하나님의 영광을 위하여 하라', ref: '고전 10:31',
    say: '일곱째, 소명입니다. 어떤 직업이 살아남을까보다, 하나님이 나를 어디에 쓰실까를 묻게 합니다.',
  },
  { id: 'p3', part: 3, kind: 'chapter', no: '3부', title: '오늘 우리 집에서', say: '그럼 오늘, 우리 집에서는 무엇부터 할 수 있을까요?', min: 4.5 },
  {
    id: 'home', part: 3, kind: 'checklist', head: '우리 집 신앙전수 여섯 가지', img: 'af-table.png',
    items: [
      ['🍚', '식탁에서 말씀 10분'], ['🤝', 'AI는 혼자 말고 함께 쓰기'], ['📵', '일주일에 한 번, 화면 끄는 날'],
      ['✍️', '감사와 기도 제목은 손으로'], ['🎁', '한 달에 한 번, 가족이 함께 섬기기'], ['🙏', '부모가 먼저 기도하는 모습'],
    ],
    say: '식탁에서 말씀 십 분. AI는 혼자 말고 함께 쓰기. 일주일에 한 번 화면 끄는 날. 감사와 기도 제목은 손으로 쓰기. 한 달에 한 번, 가족이 함께 섬기기. 그리고 부모가 먼저 기도하는 모습을 보여 주기.',
  },
  {
    id: 'grow', part: 3, kind: 'growth',
    stages: [['어린 시절', '이야기와 습관을 심고'], ['초등 고학년', '「왜?」에 함께 답하고'], ['청소년', '스스로 믿도록 곁에서 걷기']],
    say: '어릴 때는 이야기와 습관을 심고, 자라면서는 왜라는 질문에 함께 답하고, 청소년이 되면 스스로 믿도록 곁에서 함께 걸어 줍니다.',
  },
  {
    id: 'deut', part: 3, kind: 'verse', img: 'af-walk.png',
    verse: '네 자녀에게 부지런히 가르치며 집에 앉았을 때에든지 길을 갈 때에든지 누워 있을 때에든지 일어날 때에든지 이 말씀을 강론할 것이며',
    ref: '신 6:7', line: 'AI는 지식을 가르치고, 부모의 삶은 믿음을 전합니다',
    say: 'AI는 지식을 가르칠 수 있습니다. 하지만 믿음은, 하나님과 동행하는 부모의 뒷모습을 보며 전해집니다.', min: 14,
  },
  { id: 'outro', part: 3, kind: 'outro', title: 'AI에게 물었다', sub: '믿음은 삶으로 전해집니다', say: '', min: 6 },
];

// ── 시간표 ───────────────────────────────────────────────
export const FPS = 30;
export const TRANS = 18; // 장면 사이 전환(겹치는 프레임)
export const NARRATION = NARR as { seconds: (number | null)[]; files: (string | null)[]; music: string | null };
export const LEAD = 12; // 장면 시작 후 말이 시작되는 프레임

const chars = (s: string) => s.replace(/\s/g, '').length;
/** 녹음이 없을 때: 자막을 읽을 시간(초당 6.5자) */
const readSec = (s: Scene) => (s.say ? chars(s.say) / 6.5 + 1.6 : 0);

export const DUR: number[] = SCENES.map((s, i) => {
  const narr = NARRATION.seconds[i];
  const need = narr ? LEAD + Math.ceil(narr * FPS) + 20 : Math.ceil(readSec(s) * FPS) + LEAD;
  return Math.max(Math.ceil((s.min ?? 7) * FPS), need) + TRANS;
});
/** 장면 i 가 화면에 들어오는 절대 프레임(전환 겹침을 뺀 값) */
export const START: number[] = DUR.reduce<number[]>((acc, d, i) => [...acc, i === 0 ? 0 : acc[i - 1] + DUR[i - 1] - TRANS], []);
export const TOTAL = START[START.length - 1] + DUR[DUR.length - 1];
