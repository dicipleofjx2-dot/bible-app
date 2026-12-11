// 컴포지션 하나를 렌더한다(음향이 있는 영상은 package.json 의 스크립트가 먼저 만든다).
//   tsx scripts/render-comp.mts Flood               # out/flood.mp4
//   tsx scripts/render-comp.mts Flood --still 600 1200   # 그 프레임 PNG(확인용)
// 환경변수 BROWSER_EXECUTABLE: 크롬 경로(없으면 Remotion 이 내려받는다)
import path from 'node:path';
import { mkdirSync } from 'node:fs';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';

const [id, ...rest] = process.argv.slice(2);
if (!id) {
  console.error('컴포지션 이름을 주세요: Genesis5 | Flood | Relay');
  process.exit(1);
}
const root = path.resolve(import.meta.dirname, '..');
const name = id.toLowerCase();
const stillIdx = rest.indexOf('--still');
const browserExecutable = process.env.BROWSER_EXECUTABLE ?? null;
// 3D(WebGL) 장면: GPU 없는 서버에서는 소프트웨어 GL(swangle). GPU 가 있는 컴퓨터면 REMOTION_GL=angle
const chromiumOptions = { gl: (process.env.REMOTION_GL ?? 'swangle') as 'swangle' | 'angle' };
mkdirSync(path.join(root, 'out'), { recursive: true });

const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts') });
const composition = await selectComposition({ serveUrl, id, browserExecutable, chromiumOptions });
if (stillIdx >= 0) {
  for (const f of rest.slice(stillIdx + 1).map(Number).filter(Number.isFinite)) {
    const output = path.join(root, `out/${name}-f${f}.png`);
    await renderStill({ composition, serveUrl, frame: f, output, browserExecutable, chromiumOptions });
    console.log(`✓ ${output}`);
  }
} else {
  const outputLocation = path.join(root, `out/${name}.mp4`);
  await renderMedia({ composition, serveUrl, codec: 'h264', outputLocation, browserExecutable, chromiumOptions });
  console.log(`✓ ${outputLocation} (${(composition.durationInFrames / composition.fps).toFixed(1)}초)`);
}
