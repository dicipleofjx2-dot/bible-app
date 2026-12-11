// AI 장면 이미지 생성 (Gemini). 키는 코드에 없다 — 실행 환경의 네트워크 시크릿이 헤더를 채운다.
// 다른 곳에서 돌릴 때는 GEMINI_API_KEY 를 환경 변수로 준다. Node 가 프록시를 타도록 NODE_USE_ENV_PROXY=1.
// 사용: npx tsx scripts/gen-ai.mts <flood|genesis5> [이름...]   (이름을 주면 그 장면만 다시 만든다)
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { AI_SCENES } from '../src/floodArt/aiScenes.ts';
import { G5_SCENES } from '../src/genesis5/aiScenes.ts';
import { AF_IMAGES, AF_STYLE } from '../src/aifaith/images.ts';

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/openai/images/generations';
const MODEL = 'gemini-2.5-flash-image';
const KEY = process.env.GEMINI_API_KEY ?? 'proxy-injected';

import { ARK_DESC, STYLE } from './lib/aiStyle.mts';

type Result = { data?: { b64_json: string }[]; error?: { message: string } };

async function gen(name: string, prompt: string, extra: string, style = STYLE) {
  const body = { model: MODEL, prompt: `${prompt} ${extra} ${style}`, n: 1, size: '1792x1024', response_format: 'b64_json' };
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

const SETS: Record<string, { list: { file: string; prompt: string }[]; extra: string; style?: string }> = {
  flood: { list: AI_SCENES, extra: ARK_DESC },
  aifaith: { list: AF_IMAGES, extra: '', style: AF_STYLE },
  genesis5: { list: G5_SCENES, extra: '' }, // 방주가 나오는 장면에는 아래에서 ARK_DESC 를 붙인다
};
const [set, ...only] = process.argv.slice(2);
const cfg = SETS[set];
if (!cfg) throw new Error(`장면 묶음을 고르세요: ${Object.keys(SETS).join(' | ')}`);
mkdirSync('public/ai', { recursive: true });
for (const s of cfg.list) {
  const name = s.file.replace(/\.png$/, '');
  if (only.length ? !only.includes(name) : existsSync(`public/ai/${s.file}`)) continue;
  await gen(name, s.prompt, /\bark\b/i.test(s.prompt) && !cfg.extra ? ARK_DESC : cfg.extra, cfg.style);
}
