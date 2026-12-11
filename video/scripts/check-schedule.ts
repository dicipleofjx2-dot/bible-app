// 일정 계산 검사. 기준점: 12/3(목) = 107일차 = 역대상 11~13장(블로그 화면과 대조된 값).
import { BOOKS, LAST_DAY, TOTAL_CHAPTERS, dayForDate, planFor } from '../src/schedule';

const cases: [string, unknown, unknown][] = [
  ['책 수', BOOKS.length, 66],
  ['전체 장 수', TOTAL_CHAPTERS, 1189],
  ['8/19 = 1일차', dayForDate('2026-08-19'), 1],
  ['1일차', planFor(1).label, '창세기 1~3장'],
  ['1일차 주차', planFor(1).week, 1],
  ['8/23(주일) 5장', planFor(5).label, '창세기 13~17장'],
  ['12/3 = 107일차', dayForDate('2026-12-03'), 107],
  ['107일차', planFor(107).label, '역대상 11~13장'],
  ['107일차 날짜', planFor(107).date, '2026.12.03 (목)'],
  ['8/18 범위 밖', dayForDate('2026-08-18'), null],
  ['마지막 날 누적', planFor(LAST_DAY).doneAfter, 1189],
  ['마지막 날 끝', planFor(LAST_DAY).to, { bookIndex: 65, chapter: 22 }],
];

// 책 경계를 넘는 날이 한 번은 있어야 하고, 이름이 둘 다 들어가야 한다
const cross = Array.from({ length: LAST_DAY }, (_, i) => planFor(i + 1)).find(
  (p) => p.from.bookIndex !== p.to.bookIndex,
);
cases.push(['책 경계 표기', cross ? cross.label.includes(' ~ ') : false, true]);

// 하루도 빠짐·겹침 없이 이어지는지
let gap = 0;
for (let d = 2; d <= LAST_DAY; d++) if (planFor(d).doneBefore !== planFor(d - 1).doneAfter) gap++;
cases.push(['연속성', gap, 0]);

let fail = 0;
for (const [name, got, want] of cases) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}: ${JSON.stringify(got)}${ok ? '' : ` (기대 ${JSON.stringify(want)})`}`);
}
console.log(`\n마지막 날: ${LAST_DAY}일차 (${planFor(LAST_DAY).date}) · 경계 예: ${cross?.day}일차 ${cross?.label}`);
if (fail) {
  console.error(`${fail}건 실패`);
  process.exit(1);
}
