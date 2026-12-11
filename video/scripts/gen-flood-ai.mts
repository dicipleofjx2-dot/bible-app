// 노아 홍수 AI 장면 이미지 생성 (Gemini). 키는 코드에 없다 — 실행 환경의 네트워크 시크릿이 헤더를 채운다.
// 다른 곳에서 돌릴 때는 GEMINI_API_KEY 를 환경 변수로 준다.
// 사용: npx tsx scripts/gen-flood-ai.mts [이름...]   (이름을 주면 그 장면만 다시 만든다)
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { AI_SCENES } from '../src/floodArt/aiScenes.ts';

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/openai/images/generations';
const MODEL = 'gemini-2.5-flash-image';
const KEY = process.env.GEMINI_API_KEY ?? 'proxy-injected';

// 모든 장면이 같은 방주·같은 화풍이 되도록 붙이는 공통 설명
const ARK =
  'The ark is a huge rectangular box-shaped vessel (not a curved ship), proportions 300:50:30, ' +
  'dark pitch-sealed wooden planks, flat slightly pitched roof with a narrow window strip under the eaves, one large side door.';
const STYLE =
  'Photorealistic cinematic film still, epic scale, natural volumetric light, rich detail, ancient Near East setting, ' +
  'wide 16:9 composition, no text, no letters, no watermark, no modern objects.';

type Result = { data?: { b64_json: string }[]; error?: { message: string } };

async function gen(name: string, prompt: string) {
  const body = { model: MODEL, prompt: `${prompt} ${ARK} ${STYLE}`, n: 1, size: '1792x1024', response_format: 'b64_json' };
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
      body: JSON.stringify(body),
    });
    const json = (await res.json()) as Result | Result[];
    const r = Array.isArray(json) ? json[0] : json;
    if (r.data?.[0]?.b64_json) {
      writeFileSync(`public/ai/${name}.png`, Buffer.from(r.data[0].b64_json, 'base64'));
      console.log(`✓ ${name}`);
      return;
    }
    console.log(`… ${name} (${attempt}/3): ${r.error?.message ?? res.status}`);
    await new Promise((ok) => setTimeout(ok, 5000 * attempt));
  }
  throw new Error(`${name} 생성 실패`);
}

mkdirSync('public/ai', { recursive: true });
const only = process.argv.slice(2);
for (const s of AI_SCENES) {
  const name = s.file.replace(/\.png$/, '');
  if (only.length ? !only.includes(name) : existsSync(`public/ai/${s.file}`)) continue;
  await gen(name, s.prompt);
}
