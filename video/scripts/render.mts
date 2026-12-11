// 사용법:
//   npm run render                      # 오늘(서울) 일차, 인트로+아웃트로
//   npm run render -- --day 115
//   npm run render -- --from 115 --to 121   # 한 주치 일괄
//   npm run render -- --day 115 --only intro
//   npm run render -- --day 115 --still     # 확인용 PNG 한 장씩(빠름)
// 환경변수 BROWSER_EXECUTABLE: 크롬 경로(없으면 Remotion 이 내려받는다)
import path from 'node:path';
import { mkdirSync } from 'node:fs';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { LAST_DAY, planFor, todayDay } from '../src/schedule';

const args = process.argv.slice(2);
const opt = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const num = (v: string | undefined) => (v === undefined ? undefined : Number(v));

const day = num(opt('day'));
const from = num(opt('from')) ?? day ?? todayDay();
const to = num(opt('to')) ?? day ?? from;
const only = opt('only');
const still = args.includes('--still');
const ids = (['Intro', 'Outro'] as const).filter((id) => !only || id.toLowerCase() === only.toLowerCase());

if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to > LAST_DAY || from > to) {
  console.error(`일차 범위가 잘못됐습니다: ${from}~${to} (1~${LAST_DAY})`);
  process.exit(1);
}
if (ids.length === 0) {
  console.error('--only 는 intro 또는 outro 입니다');
  process.exit(1);
}

const root = path.resolve(import.meta.dirname, '..');
const outDir = path.join(root, 'out');
mkdirSync(outDir, { recursive: true });
const browserExecutable = process.env.BROWSER_EXECUTABLE ?? null;

const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts') });

for (let d = from; d <= to; d++) {
  const inputProps = { day: d };
  for (const id of ids) {
    const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable });
    const base = path.join(outDir, `${String(d).padStart(3, '0')}-${id.toLowerCase()}`);
    if (still) {
      // 동작이 다 끝난 뒤 한 장(끝 페이드 직전)
      const frame = composition.durationInFrames - 25;
      await renderStill({ composition, serveUrl, inputProps, output: `${base}.png`, frame, browserExecutable });
      console.log(`✓ ${base}.png`);
    } else {
      await renderMedia({ composition, serveUrl, inputProps, codec: 'h264', outputLocation: `${base}.mp4`, browserExecutable });
      console.log(`✓ ${base}.mp4  (${planFor(d).label})`);
    }
  }
}
