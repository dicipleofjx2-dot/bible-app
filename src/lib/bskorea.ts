/**
 * 대한성서공회 성경읽기로 보내는 주소를 만든다.
 *
 * 개역개정 본문을 앱에 담아 두는 것과, 성서공회 사이트로 보내 거기서 읽게 하는
 * 것은 전혀 다르다. 앞은 저작물을 복제해 배포하는 것이고, 뒤는 저작권자가 직접
 * 제공하는 자리로 안내하는 것뿐이다. 그래서 큐티 본문은 여기로 보낸다.
 *
 * 주소 형식 (2026-12-08 실제 사이트에서 확인):
 *   https://bible.bskorea.or.kr/bible/NKRV/EZK.9
 * 성서공회의 새 「성경플랫폼」이다. 예전 korbibReadpage.php 는 컴퓨터용 화면이라
 * 휴대폰에서 글씨가 작고 옆으로 밀렸다. 새 곳은 휴대폰 화면에 맞고, 로그인 없이
 * 읽히며, 앞뒤 장 화살표가 있다. `NKRV`가 개역개정, 책은 아래 USFM 코드.
 * 절까지 붙이면(EZK.9.6) 그 한 절만 보여 주므로 장 단위로 보낸다.
 */

const BASE = 'https://bible.bskorea.or.kr/bible';

/** 개역개정 */
const VERSION = 'NKRV';

/**
 * 66권 코드(USFM). 66권 모두 새 사이트에서 열리는 것을 확인했다.
 *
 * 우리 DB의 book_id(창세기 1 … 요한계시록 66) 순서와 같다. 이름으로 맞추면
 * 「요한1서」·「요한일서」처럼 표기가 갈릴 때 조용히 어긋나므로 번호로 맞춘다.
 */
const BOOK_CODES = [
  'GEN', 'EXO', 'LEV', 'NUM', 'DEU', 'JOS', 'JDG', 'RUT', '1SA', '2SA',
  '1KI', '2KI', '1CH', '2CH', 'EZR', 'NEH', 'EST', 'JOB', 'PSA', 'PRO',
  'ECC', 'SNG', 'ISA', 'JER', 'LAM', 'EZK', 'DAN', 'HOS', 'JOL', 'AMO',
  'OBA', 'JON', 'MIC', 'NAM', 'HAB', 'ZEP', 'HAG', 'ZEC', 'MAL', 'MAT',
  'MRK', 'LUK', 'JHN', 'ACT', 'ROM', '1CO', '2CO', 'GAL', 'EPH', 'PHP',
  'COL', '1TH', '2TH', '1TI', '2TI', 'TIT', 'PHM', 'HEB', 'JAS', '1PE',
  '2PE', '1JN', '2JN', '3JN', 'JUD', 'REV',
];

/**
 * 이 본문을 성서공회에서 여는 주소 (장 단위).
 *
 * 모르는 book_id면 null을 돌려준다 — 엉뚱한 곳으로 보내느니 단추를 안 보이는
 * 편이 낫다. startVerse 는 예전 주소와 호출부를 맞추려고 받기만 한다.
 */
export function bskoreaReadUrl(bookId: number, chapter: number, _startVerse: number): string | null {
  const code = BOOK_CODES[bookId - 1];
  if (!code || chapter < 1) return null;
  return `${BASE}/${VERSION}/${code}.${chapter}`;
}

/**
 * ESV(Crossway)를 esv.org 에서 연다.
 *
 * ESV 본문은 Crossway 저작물이라 앱에 담지 않는다. 대신 출판사가 직접 공개한
 * 자리로 보낸다 — 성서공회와 같은 방식이다.
 *
 * 주소 형식은 2026-08-22에 확인했다.
 *   https://www.esv.org/Ezekiel+9:6/   ·   .../1+Samuel+1:1/   ·   .../Psalms+23:1/
 * 우리 DB 의 `books.name_en`("1 Samuel", "Psalms")이 그대로 통한다.
 */
export function esvReadUrl(bookNameEn: string, chapter: number, startVerse: number): string | null {
  const name = bookNameEn.trim();
  if (!name) return null;
  const ref = `${name} ${chapter}:${Math.max(1, startVerse)}`;
  return `https://www.esv.org/${encodeURIComponent(ref).replace(/%20/g, '+')}/`;
}

/**
 * BibleGateway 로 보낸다 — NIV·현대인의 성경처럼 그 사이트가 공개한 역본.
 *
 * BibleGateway 는 NIV 판권을 가진 Zondervan 계열이 운영한다. 본문을 우리가
 * 복제하지 않고 그 자리로 안내만 하므로 성서공회·esv.org 와 같은 방식이다.
 *
 * 주소 형식은 2026-08-22에 확인했다.
 *   https://www.biblegateway.com/passage/?search=Ezekiel%209:6&version=NIV
 * 책 이름은 영어(books.name_en)를 쓴다. 한글 역본(KLB)이라도 검색어는 영어여야
 * 한다 — 사이트가 영어 책 이름으로 찾는다.
 */
export function bibleGatewayUrl(
  bookNameEn: string,
  chapter: number,
  startVerse: number,
  version: string,
): string | null {
  const name = bookNameEn.trim();
  if (!name) return null;
  const ref = `${name} ${chapter}:${Math.max(1, startVerse)}`;
  return `https://www.biblegateway.com/passage/?search=${encodeURIComponent(ref)}&version=${version}`;
}

/** 링크로만 보는 역본이 어디로 가는지 한 곳에 모은다. */
export const LINK_SOURCE_LABEL: Record<string, string> = {
  krv: '대한성서공회',
  klb: 'Bible Gateway',
  koerv: 'Bible Gateway',
  esv: 'ESV.org',
  niv: 'Bible Gateway',
  tgl: 'Bible Gateway',
};

/**
 * 이 역본을 바깥에서 여는 주소.
 *
 * 화면마다 if 를 늘어놓으면 역본을 더할 때 빠뜨리는 곳이 생긴다. 여기 한 곳만
 * 고치면 큐티·성경읽기·통독이 함께 따라온다.
 */
export function externalReadUrl(
  translation: string,
  bookId: number,
  bookNameEn: string,
  chapter: number,
  startVerse: number,
): string | null {
  if (translation === 'krv') return bskoreaReadUrl(bookId, chapter, startVerse);
  if (translation === 'esv') return esvReadUrl(bookNameEn, chapter, startVerse);
  if (translation === 'niv') return bibleGatewayUrl(bookNameEn, chapter, startVerse, 'NIV');
  if (translation === 'klb') return bibleGatewayUrl(bookNameEn, chapter, startVerse, 'KLB');
  if (translation === 'koerv') return bibleGatewayUrl(bookNameEn, chapter, startVerse, 'KOERV');
  // 따갈로그 — Magandang Balita Biblia. 2026-08-25 에 실제로 본문이 나오는 것을
  // 확인했다(요한복음 3:16 이 따갈로그로 옴). Bible Gateway 는 없는 판본 코드에도
  // 200 을 돌려주므로 코드만 보고 되는 줄 알면 안 된다.
  if (translation === 'tgl') return bibleGatewayUrl(bookNameEn, chapter, startVerse, 'MBBTAG');
  return null;
}
