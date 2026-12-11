// 성경통독365 일정: 2026-08-19(수) 시작, 평일(월~토) 3장 · 주일 5장, 한 주는 수~화.
// 일차 계산은 이 파일 하나에서만 한다 — 영상·렌더 스크립트·검사가 모두 여기를 쓴다.

export type Section =
  | '율법서' | '역사서' | '시가서' | '대선지서' | '소선지서'
  | '복음서' | '바울서신' | '일반서신' | '예언서';

export type Book = { name: string; chapters: number; section: Section };

const B = (section: Section, list: [string, number][]): Book[] =>
  list.map(([name, chapters]) => ({ name, chapters, section }));

export const BOOKS: Book[] = [
  ...B('율법서', [['창세기', 50], ['출애굽기', 40], ['레위기', 27], ['민수기', 36], ['신명기', 34]]),
  ...B('역사서', [
    ['여호수아', 24], ['사사기', 21], ['룻기', 4], ['사무엘상', 31], ['사무엘하', 24],
    ['열왕기상', 22], ['열왕기하', 25], ['역대상', 29], ['역대하', 36], ['에스라', 10],
    ['느헤미야', 13], ['에스더', 10],
  ]),
  ...B('시가서', [['욥기', 42], ['시편', 150], ['잠언', 31], ['전도서', 12], ['아가', 8]]),
  ...B('대선지서', [['이사야', 66], ['예레미야', 52], ['예레미야애가', 5], ['에스겔', 48], ['다니엘', 12]]),
  ...B('소선지서', [
    ['호세아', 14], ['요엘', 3], ['아모스', 9], ['오바댜', 1], ['요나', 4], ['미가', 7],
    ['나훔', 3], ['하박국', 3], ['스바냐', 3], ['학개', 2], ['스가랴', 14], ['말라기', 4],
  ]),
  ...B('복음서', [['마태복음', 28], ['마가복음', 16], ['누가복음', 24], ['요한복음', 21]]),
  ...B('역사서', [['사도행전', 28]]),
  ...B('바울서신', [
    ['로마서', 16], ['고린도전서', 16], ['고린도후서', 13], ['갈라디아서', 6], ['에베소서', 6],
    ['빌립보서', 4], ['골로새서', 4], ['데살로니가전서', 5], ['데살로니가후서', 3],
    ['디모데전서', 6], ['디모데후서', 4], ['디도서', 3], ['빌레몬서', 1],
  ]),
  ...B('일반서신', [
    ['히브리서', 13], ['야고보서', 5], ['베드로전서', 5], ['베드로후서', 3],
    ['요한일서', 5], ['요한이서', 1], ['요한삼서', 1], ['유다서', 1],
  ]),
  ...B('예언서', [['요한계시록', 22]]),
];

export const TOTAL_CHAPTERS = BOOKS.reduce((s, b) => s + b.chapters, 0); // 1189

const START_UTC = Date.UTC(2026, 7, 19); // 2026-08-19
const DAY_MS = 86_400_000;
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export const chaptersOn = (day: number): number =>
  new Date(START_UTC + (day - 1) * DAY_MS).getUTCDay() === 0 ? 5 : 3;

/** 통독이 끝나는 일차(마지막 날은 남은 장만 읽는다) */
export const LAST_DAY: number = (() => {
  let done = 0;
  let d = 0;
  while (done < TOTAL_CHAPTERS) done += chaptersOn(++d);
  return d;
})();

export type ChapterRef = { bookIndex: number; chapter: number };

/** 성경 전체에서 n번째 장(0부터) */
export const chapterAt = (n: number): ChapterRef => {
  let rest = n;
  for (let i = 0; i < BOOKS.length; i++) {
    if (rest < BOOKS[i].chapters) return { bookIndex: i, chapter: rest + 1 };
    rest -= BOOKS[i].chapters;
  }
  throw new RangeError(`장 번호 범위 밖: ${n}`);
};

export type DayPlan = {
  day: number;
  week: number; // 수요일 시작
  date: string; // 2026.12.10 (목)
  doneBefore: number; // 오늘 전까지 누적 장 수
  doneAfter: number; // 오늘까지 누적 장 수
  from: ChapterRef;
  to: ChapterRef;
  label: string; // 역대하 1~3장 / 창세기 50장 ~ 출애굽기 2장
  section: Section;
};

const pad = (n: number) => String(n).padStart(2, '0');

export const planFor = (day: number): DayPlan => {
  if (!Number.isInteger(day) || day < 1 || day > LAST_DAY) {
    throw new RangeError(`일차는 1~${LAST_DAY} 사이여야 합니다: ${day}`);
  }
  let doneBefore = 0;
  for (let d = 1; d < day; d++) doneBefore += chaptersOn(d);
  const doneAfter = Math.min(TOTAL_CHAPTERS, doneBefore + chaptersOn(day));
  const from = chapterAt(doneBefore);
  const to = chapterAt(doneAfter - 1);

  const fromName = BOOKS[from.bookIndex].name;
  const label =
    from.bookIndex === to.bookIndex
      ? from.chapter === to.chapter
        ? `${fromName} ${from.chapter}장`
        : `${fromName} ${from.chapter}~${to.chapter}장`
      : `${fromName} ${from.chapter}장 ~ ${BOOKS[to.bookIndex].name} ${to.chapter}장`;

  const dt = new Date(START_UTC + (day - 1) * DAY_MS);
  const date = `${dt.getUTCFullYear()}.${pad(dt.getUTCMonth() + 1)}.${pad(dt.getUTCDate())} (${WEEKDAYS[dt.getUTCDay()]})`;

  return {
    day,
    week: Math.floor((day - 1) / 7) + 1,
    date,
    doneBefore,
    doneAfter,
    from,
    to,
    label,
    section: BOOKS[from.bookIndex].section,
  };
};

/** 서울 날짜(YYYY-MM-DD) → 일차. 범위 밖이면 null */
export const dayForDate = (isoDate: string): number | null => {
  const [y, m, d] = isoDate.split('-').map(Number);
  const day = Math.round((Date.UTC(y, m - 1, d) - START_UTC) / DAY_MS) + 1;
  return day >= 1 && day <= LAST_DAY ? day : null;
};

/** 지금 서울 날짜의 일차(범위 밖이면 1일차) */
export const todayDay = (): number => {
  const seoul = new Date(Date.now() + 9 * 3_600_000).toISOString().slice(0, 10);
  return dayForDate(seoul) ?? 1;
};
